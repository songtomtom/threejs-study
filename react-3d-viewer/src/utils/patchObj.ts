/**
 * OBJ 파일의 Y좌표를 뒤집어서 새 파일로 다운로드
 * v x y z  →  v x -y z
 */
export async function downloadFlippedObj(url: string, filename = 'model-flipY.obj') {
  const res = await fetch(url)
  const text = await res.text()

  const patched = text
    .split('\n')
    .map((line) => {
      const trimmed = line.trimStart()
      if (!trimmed.startsWith('v ')) return line
      const parts = line.split(/\s+/)
      // parts: ['v', x, y, z]
      if (parts.length < 4) return line
      const y = parseFloat(parts[2])
      parts[2] = String(-y)
      return parts.join(' ')
    })
    .join('\n')

  const blob = new Blob([patched], { type: 'text/plain' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
