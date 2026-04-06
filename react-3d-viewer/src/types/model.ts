export type ModelType = 'obj'

export interface ModelData {
  url: string
  type: ModelType
}

export interface ViewerOptions {
  color: string
  wireframe: boolean
  autoRotate: boolean
  metalness: number
  roughness: number
  showGrid: boolean
  flipY: boolean
  partColors: Record<string, string>   // partName → hex color
  selectedPart: string | null
}

export const DEFAULT_OPTIONS: ViewerOptions = {
  color: '#8899aa',
  wireframe: false,
  autoRotate: false,
  metalness: 0.3,
  roughness: 0.5,
  showGrid: true,
  flipY: false,
  partColors: {},
  selectedPart: null,
}
