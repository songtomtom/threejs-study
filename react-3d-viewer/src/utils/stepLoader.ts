import * as THREE from 'three'
import type { StepMeshData } from './stepWorker'

type ProgressCallback = (msg: string) => void

export function loadStepFile(
  url: string,
  onProgress?: ProgressCallback,
): { promise: Promise<THREE.Group>; abort: () => void } {
  let worker: Worker | null = new Worker(
    new URL('./stepWorker.ts', import.meta.url),
    { type: 'module' },
  )

  const promise = new Promise<THREE.Group>((resolve, reject) => {
    if (!worker) return reject(new Error('Worker not created'))

    worker.onmessage = (e) => {
      const data = e.data

      if (data.type === 'progress') {
        onProgress?.(data.message)
        return
      }

      if (data.type === 'error') {
        worker?.terminate()
        worker = null
        reject(new Error(data.message))
        return
      }

      // data.type === 'done'
      const group = new THREE.Group()

      for (const mesh of data.meshes as StepMeshData[]) {
        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(mesh.position, 3))

        if (mesh.normal) {
          geometry.setAttribute('normal', new THREE.BufferAttribute(mesh.normal, 3))
        }

        if (mesh.index) {
          geometry.setIndex(new THREE.BufferAttribute(mesh.index, 1))
        }

        let color = 0x8899aa
        if (mesh.color) {
          color = new THREE.Color(mesh.color[0], mesh.color[1], mesh.color[2]).getHex()
        }

        const material = new THREE.MeshStandardMaterial({
          color,
          side: THREE.DoubleSide,
        })

        group.add(new THREE.Mesh(geometry, material))
      }

      worker?.terminate()
      worker = null
      resolve(group)
    }

    worker.onerror = (err) => {
      worker?.terminate()
      worker = null
      reject(new Error(err.message))
    }

    worker.postMessage({ url })
  })

  return {
    promise,
    abort: () => {
      worker?.terminate()
      worker = null
    },
  }
}
