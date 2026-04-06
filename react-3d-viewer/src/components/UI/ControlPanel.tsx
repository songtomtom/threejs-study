import { useState } from 'react'
import type { ViewerOptions } from '../../types/model'

type Props = {
  options: ViewerOptions
  onChange: (opts: ViewerOptions) => void
  parts: string[]
  onExport?: () => void
}

/** 깨진 ASCII 문자 정리 */
function sanitizeName(name: string): string {
  const clean = name.replace(/[^\x20-\x7E]/g, '').replace(/^[_?\s]+/, '').trim()
  return clean || name
}

function Slider({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number
  onChange: (v: number) => void
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs text-gray-400">{label} <span className="text-gray-500">{value.toFixed(2)}</span></span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-blue-500"
      />
    </label>
  )
}

function Toggle({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (v: boolean) => void
}) {
  return (
    <button onClick={() => onChange(!checked)} className="flex items-center justify-between w-full">
      <span className="text-xs text-gray-400">{label}</span>
      <div className={`w-9 h-5 rounded-full relative transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-600'}`}>
        <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
      </div>
    </button>
  )
}

export function ControlPanel({ options, onChange, parts, onExport }: Props) {
  const [search, setSearch] = useState('')
  const [collapsed, setCollapsed] = useState(false)

  const set = <K extends keyof ViewerOptions>(key: K, val: ViewerOptions[K]) =>
    onChange({ ...options, [key]: val })

  const selectedPart = options.selectedPart
  const partColor = selectedPart ? (options.partColors[selectedPart] ?? options.color) : options.color

  function setPartColor(color: string) {
    if (!selectedPart) return
    onChange({ ...options, partColors: { ...options.partColors, [selectedPart]: color } })
  }

  function clearPartColor() {
    if (!selectedPart) return
    const next = { ...options.partColors }
    delete next[selectedPart]
    onChange({ ...options, partColors: next })
  }

  function clearAllPartColors() {
    onChange({ ...options, partColors: {}, selectedPart: null })
  }

  const filteredParts = parts.filter((n) =>
    sanitizeName(n).toLowerCase().includes(search.toLowerCase())
  )
  const customCount = Object.keys(options.partColors).length

  return (
    <div className="absolute top-4 right-4 z-20 w-64 bg-gray-900/95 backdrop-blur rounded-xl border border-gray-700 flex flex-col overflow-hidden" style={{ maxHeight: 'calc(100vh - 5rem)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700 shrink-0">
        <span className="text-sm font-semibold text-gray-200">Controls</span>
        <button onClick={() => setCollapsed(c => !c)} className="text-gray-500 hover:text-gray-300 text-xs">
          {collapsed ? '▼' : '▲'}
        </button>
      </div>

      {!collapsed && (
        <div className="overflow-y-auto flex flex-col gap-3 p-4">

          {/* Global color */}
          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-400">Global Color</span>
            <div className="flex items-center gap-2">
              <input type="color" value={options.color}
                onChange={(e) => set('color', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
              <span className="text-xs text-gray-500 font-mono">{options.color}</span>
            </div>
          </div>

          <Slider label="Metalness" value={options.metalness} min={0} max={1} step={0.05}
            onChange={(v) => set('metalness', v)} />
          <Slider label="Roughness" value={options.roughness} min={0} max={1} step={0.05}
            onChange={(v) => set('roughness', v)} />

          <div className="border-t border-gray-700 pt-2 flex flex-col gap-2">
            <Toggle label="Wireframe"   checked={options.wireframe}  onChange={(v) => set('wireframe', v)} />
            <Toggle label="Auto Rotate" checked={options.autoRotate} onChange={(v) => set('autoRotate', v)} />
            <Toggle label="Flip Y"      checked={options.flipY}      onChange={(v) => set('flipY', v)} />
            <Toggle label="Grid"        checked={options.showGrid}   onChange={(v) => set('showGrid', v)} />
          </div>

          {/* Export */}
          {onExport && (
            <button onClick={onExport}
              className="w-full py-1.5 text-xs rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-200 transition-colors">
              Export PNG
            </button>
          )}

          {/* Parts */}
          {parts.length > 0 && (
            <div className="border-t border-gray-700 pt-2 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-200">
                  Parts <span className="text-gray-500 font-normal">{parts.length}개</span>
                </span>
                {customCount > 0 && (
                  <button onClick={clearAllPartColors} className="text-xs text-red-400 hover:text-red-300">
                    전체 초기화
                  </button>
                )}
              </div>

              {/* Search */}
              <input
                type="text"
                placeholder="파트 검색..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-gray-800 text-xs text-gray-300 rounded px-2 py-1.5 border border-gray-700 focus:border-blue-500 outline-none"
              />

              {/* List */}
              <div className="flex flex-col gap-0.5" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {filteredParts.length === 0 && (
                  <span className="text-xs text-gray-600 text-center py-2">검색 결과 없음</span>
                )}
                {filteredParts.map((name) => {
                  const isSelected = selectedPart === name
                  const hasCustom = name in options.partColors
                  const label = sanitizeName(name)
                  return (
                    <button
                      key={name}
                      onClick={() => set('selectedPart', isSelected ? null : name)}
                      className={`flex items-center gap-2 px-2 py-1 text-xs rounded text-left transition-colors ${
                        isSelected ? 'bg-blue-600/30 text-blue-300' : 'text-gray-400 hover:bg-gray-800'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0 border border-gray-600"
                        style={{ backgroundColor: hasCustom ? options.partColors[name] : 'transparent' }}
                      />
                      <span className="truncate">{label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Selected part color */}
              {selectedPart && (
                <div className="bg-gray-800/60 rounded-lg p-2 flex flex-col gap-2">
                  <span className="text-xs text-gray-300 font-mono truncate">{sanitizeName(selectedPart)}</span>
                  <div className="flex items-center gap-2">
                    <input type="color" value={partColor}
                      onChange={(e) => setPartColor(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent" />
                    <span className="text-xs text-gray-500 font-mono">{partColor}</span>
                    {selectedPart in options.partColors && (
                      <button onClick={clearPartColor} className="ml-auto text-xs text-red-400 hover:text-red-300">
                        reset
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
