import { useCallback } from 'react'
import { getFileType } from '../../utils/fileHelpers'
import type { ModelType } from '../../types/model'

type Props = {
  onFile: (url: string, type: ModelType) => void
}

export function FileDropZone({ onFile }: Props) {
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (!file) return

      const fileType = getFileType(file.name)
      if (!fileType) {
        alert('지원하지 않는 형식입니다. OBJ, FBX, GLTF, GLB 파일만 가능합니다.')
        return
      }

      const url = URL.createObjectURL(file)
      onFile(url, fileType)
    },
    [onFile],
  )

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="border-2 border-dashed border-gray-400 rounded-xl p-12
                 flex items-center justify-center text-gray-500 cursor-pointer
                 hover:border-blue-400 hover:text-blue-400 transition-colors"
    >
      <p>OBJ / FBX / GLTF / GLB 파일을 드래그하여 업로드</p>
    </div>
  )
}
