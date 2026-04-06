import { useEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import * as THREE from 'three'
import type { ModelType, ViewerOptions } from '../../types/model'

type Props = {
  url: string
  fileType: ModelType
  options: ViewerOptions
  onError?: (err: string) => void
  onLoading?: (msg: string | null) => void
  onPartsFound?: (names: string[]) => void
}

function fitAndFrame(inner: THREE.Group, camera: THREE.Camera, controls: any) {
  const box = new THREE.Box3().setFromObject(inner)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const maxDim = Math.max(size.x, size.y, size.z)

  if (maxDim > 0) {
    const scale = 2 / maxDim
    inner.scale.setScalar(scale)
    inner.position.copy(center).multiplyScalar(-scale)
  }

  const dist = 3.5
  camera.position.set(dist, dist * 0.7, dist)
  camera.lookAt(0, 0, 0)
  camera.updateProjectionMatrix()

  if (controls && 'target' in controls) {
    controls.target.set(0, 0, 0)
    controls.update()
  }
}

function clearGroup(group: THREE.Group) {
  while (group.children.length) {
    group.remove(group.children[0])
  }
  group.position.set(0, 0, 0)
  group.scale.set(1, 1, 1)
  group.rotation.set(0, 0, 0)
}

function applyMaterials(group: THREE.Group, opts: ViewerOptions) {
  const baseColor = new THREE.Color(opts.color)

  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const mats = Array.isArray(child.material) ? child.material : [child.material]
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial) {
          // per-part color or global color
          const partColor = opts.partColors[child.name]
          m.color.copy(partColor ? new THREE.Color(partColor) : baseColor)

          m.wireframe = opts.wireframe
          m.metalness = opts.metalness
          m.roughness = opts.roughness

          // highlight selected part
          m.emissive.set(opts.selectedPart === child.name ? 0x333333 : 0x000000)

          m.needsUpdate = true
        }
      }
    }
  })
}

export function ModelLoader({ url, fileType, options, onError, onLoading, onPartsFound }: Props) {
  const outerRef = useRef<THREE.Group>(null)
  const innerRef = useRef<THREE.Group>(null)

  const onErrorRef = useRef(onError)
  const onLoadingRef = useRef(onLoading)
  const onPartsFoundRef = useRef(onPartsFound)
  onErrorRef.current = onError
  onLoadingRef.current = onLoading
  onPartsFoundRef.current = onPartsFound

  const optionsRef = useRef(options)
  optionsRef.current = options

  const { camera, controls } = useThree()

  // Load model
  useEffect(() => {
    let cancelled = false
    const inner = innerRef.current
    if (!inner) return

    onLoadingRef.current?.('모델 로드 중...')

    const loader = new OBJLoader()

    loader.load(
      url,
      (result) => {
        if (cancelled) return
        clearGroup(inner)
        const object = result

        // Collect part names + assign names to unnamed meshes
        const partNames: string[] = []
        let unnamed = 0
        object.traverse((child: THREE.Object3D) => {
          if (child instanceof THREE.Mesh) {
            if (!child.name) {
              child.name = `Part_${++unnamed}`
            }
            partNames.push(child.name)

            const oldMat = child.material as THREE.Material
            const newMat = new THREE.MeshStandardMaterial({
              color: optionsRef.current.color,
              metalness: optionsRef.current.metalness,
              roughness: optionsRef.current.roughness,
              wireframe: optionsRef.current.wireframe,
              side: THREE.DoubleSide,
            })
            child.material = newMat
            oldMat.dispose()
          }
        })

        inner.add(object)
        fitAndFrame(inner, camera, controls)
        onLoadingRef.current?.(null)
        onPartsFoundRef.current?.(partNames)
      },
      undefined,
      (err) => {
        if (!cancelled) {
          console.error('Model load error:', err)
          onErrorRef.current?.(`모델 로드 실패: ${err instanceof Error ? err.message : String(err)}`)
          onLoadingRef.current?.(null)
        }
      },
    )

    return () => {
      cancelled = true
      onLoadingRef.current?.(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, fileType, camera, controls])

  // Apply material changes
  useEffect(() => {
    if (innerRef.current) {
      applyMaterials(innerRef.current, options)
    }
  }, [options])

  // Flip Y
  useEffect(() => {
    if (!outerRef.current) return
    outerRef.current.rotation.x = options.flipY ? Math.PI : 0
  }, [options.flipY])

  // Auto-rotate
  useFrame((_, delta) => {
    if (outerRef.current && optionsRef.current.autoRotate) {
      outerRef.current.rotation.y += delta * 0.5
    }
  })

  return (
    <group ref={outerRef}>
      <group ref={innerRef} />
    </group>
  )
}
