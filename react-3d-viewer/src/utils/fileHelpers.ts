import type { ModelType } from '../types/model'

export function getFileType(filename: string): ModelType | null {
  const ext = filename.split('.').pop()?.toLowerCase()
  return ext === 'obj' ? 'obj' : null
}
