import { useState, useCallback, useRef } from 'react'
import { ModelViewer } from './components/Viewer/ModelViewer'
import type { ModelViewerHandle } from './components/Viewer/ModelViewer'
import { FileDropZone } from './components/UI/FileDropZone'
import { ControlPanel } from './components/UI/ControlPanel'
import { LandingPage } from './pages/LandingPage'
import { DEFAULT_OPTIONS } from './types/model'
import type { ModelType, ViewerOptions } from './types/model'
import { downloadFlippedObj } from './utils/patchObj'

const PRESETS: { label: string; url: string; type: ModelType }[] = [
  { label: 'Coding Drone', url: '/coding-drone.obj', type: 'obj' },
]

export default function App() {
  const [page, setPage] = useState<'viewer' | 'landing'>('viewer')
  const [model, setModel] = useState<{ url: string; type: ModelType } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [options, setOptions] = useState<ViewerOptions>({ ...DEFAULT_OPTIONS })
  const [parts, setParts] = useState<string[]>([])

  const viewerRef = useRef<ModelViewerHandle>(null)

  const onLoading = useCallback((msg: string | null) => setLoading(msg), [])
  const onPartsFound = useCallback((names: string[]) => setParts(names), [])

  function pick(index: number) {
    const p = PRESETS[index]
    setError(null)
    setLoading(null)
    setActive(index)
    setParts([])
    setOptions({ ...DEFAULT_OPTIONS })
    setModel({ url: p.url, type: p.type })
  }

  function handleExport() {
    viewerRef.current?.exportPNG()
  }

  async function handleFlipYPatch() {
    if (!model || model.type !== 'obj') {
      alert('OBJ 파일만 Y 패치가 가능합니다.')
      return
    }
    const filename = model.url.split('/').pop()?.replace(/\.obj$/i, '-flipY.obj') ?? 'model-flipY.obj'
    await downloadFlippedObj(model.url, filename)
  }

  if (page === 'landing') {
    return <LandingPage onBack={() => setPage('viewer')} />
  }

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white">
      <header className="flex items-center gap-4 p-4 border-b border-gray-800">
        <span className="text-lg font-semibold shrink-0">3D Viewer</span>
        <button
          onClick={() => setPage('landing')}
          className="px-3 py-1.5 text-sm rounded-lg bg-indigo-700/50 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-colors"
        >
          ✦ 랜딩 페이지
        </button>

        <div className="flex gap-2 flex-wrap">
          {PRESETS.map((p, i) => (
            <button
              key={i}
              onClick={() => pick(i)}
              disabled={!!loading}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                active === i
                  ? 'bg-blue-600 text-white'
                  : loading
                    ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 shrink-0">
          {/* Flip Y 패치 다운로드 — OBJ 전용 */}
          {model?.type === 'obj' && !loading && (
            <button
              onClick={handleFlipYPatch}
              title="Y좌표 뒤집힌 OBJ 파일 다운로드"
              className="px-3 py-1.5 text-sm rounded-lg bg-amber-700/50 hover:bg-amber-700 text-amber-300 transition-colors"
            >
              Flip Y 패치 저장
            </button>
          )}

          {model && !loading && (
            <button
              onClick={() => { setModel(null); setError(null); setActive(null); setOptions({ ...DEFAULT_OPTIONS }); setParts([]) }}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              초기화
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex relative">
        {model ? (
          <>
            <ModelViewer
              ref={viewerRef}
              url={model.url}
              fileType={model.type}
              options={options}
              onError={(msg) => setError(msg)}
              onLoading={onLoading}
              onPartsFound={onPartsFound}
            />

            <ControlPanel
              options={options}
              onChange={setOptions}
              parts={parts}
              onExport={handleExport}
            />

            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-950/70 z-10">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-gray-300">{loading}</p>
                </div>
              </div>
            )}

            {error && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-900/80 text-red-200 px-4 py-2 rounded-lg text-sm z-20">
                {error}
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8">
            <p className="text-gray-500">위 버튼으로 모델을 선택하거나 파일을 드래그하세요</p>
            <FileDropZone onFile={(url, type) => { setError(null); setActive(null); setParts([]); setModel({ url, type }) }} />
          </div>
        )}
      </main>
    </div>
  )
}
