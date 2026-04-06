/// <reference lib="webworker" />

import occtimport from 'occt-import-js'

// Serializable mesh data to send back to main thread
export type StepMeshData = {
  position: Float32Array
  normal: Float32Array | null
  index: Uint32Array | null
  color: [number, number, number] | null
}

let occtInstance: Awaited<ReturnType<typeof occtimport>> | null = null

async function getOcct() {
  if (!occtInstance) {
    occtInstance = await occtimport({
      locateFile: (name: string) => {
        if (name.endsWith('.wasm')) {
          return '/occt-import-js.wasm'
        }
        return name
      },
    } as any)
  }
  return occtInstance
}

self.onmessage = async (e: MessageEvent<{ url: string }>) => {
  try {
    self.postMessage({ type: 'progress', message: 'WASM 엔진 초기화 중...' })
    const occt = await getOcct()

    self.postMessage({ type: 'progress', message: '파일 다운로드 중...' })
    const response = await fetch(e.data.url)
    const buffer = await response.arrayBuffer()

    self.postMessage({ type: 'progress', message: 'STEP 파싱 중... (대용량 파일은 시간이 걸립니다)' })
    const result = occt.ReadStepFile(new Uint8Array(buffer), null)

    const meshes: StepMeshData[] = result.meshes.map((mesh: any) => ({
      position: new Float32Array(mesh.attributes.position.array),
      normal: mesh.attributes.normal
        ? new Float32Array(mesh.attributes.normal.array)
        : null,
      index: mesh.index ? new Uint32Array(mesh.index.array) : null,
      color: mesh.color ? [mesh.color[0], mesh.color[1], mesh.color[2]] : null,
    }))

    // Transfer ArrayBuffers for zero-copy
    const transferables: ArrayBuffer[] = []
    for (const m of meshes) {
      transferables.push(m.position.buffer)
      if (m.normal) transferables.push(m.normal.buffer)
      if (m.index) transferables.push(m.index.buffer)
    }

    self.postMessage({ type: 'done', meshes }, transferables as any)
  } catch (err: any) {
    self.postMessage({ type: 'error', message: err?.message ?? String(err) })
  }
}
