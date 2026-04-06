import { useRef, useImperativeHandle, forwardRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Grid } from '@react-three/drei'
import { ModelLoader } from './ModelLoader'
import type { ModelType, ViewerOptions } from '../../types/model'

export type ModelViewerHandle = {
  exportPNG: () => void
}

type Props = {
  url: string
  fileType: ModelType
  options: ViewerOptions
  onError?: (err: string) => void
  onLoading?: (msg: string | null) => void
  onPartsFound?: (names: string[]) => void
}

export const ModelViewer = forwardRef<ModelViewerHandle, Props>(
  ({ url, fileType, options, onError, onLoading, onPartsFound }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useImperativeHandle(ref, () => ({
      exportPNG() {
        const canvas = canvasRef.current
        if (!canvas) return
        const link = document.createElement('a')
        link.download = 'model-snapshot.png'
        link.href = canvas.toDataURL('image/png')
        link.click()
      },
    }))

    return (
      <Canvas
        ref={canvasRef}
        camera={{ position: [2, 2, 2], fov: 50 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ preserveDrawingBuffer: true }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <Environment preset="city" />
        <ModelLoader
          key={url}
          url={url}
          fileType={fileType}
          options={options}
          onError={onError}
          onLoading={onLoading}
          onPartsFound={onPartsFound}
        />
        <OrbitControls makeDefault />
        {options.showGrid && <Grid args={[10, 10]} />}
      </Canvas>
    )
  }
)
