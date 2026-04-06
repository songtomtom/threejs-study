import { useRef, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScrollControls, Scroll, useScroll, Environment } from '@react-three/drei'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import * as THREE from 'three'

// ─── 드론 모델 + 스크롤 애니메이션 ────────────────────────────────────────────
// 스크롤 0   → 왼쪽 (-3)
// 스크롤 0.5 → 오른쪽 (+3)
// 스크롤 1   → 왼쪽 (-3)
// cos 공식: x = -3 * cos(offset * 2π)
function DroneModel() {
  const outerRef = useRef<THREE.Group>(null)
  const innerRef = useRef<THREE.Group>(null)
  const scroll   = useScroll()

  useFrame(() => {
    const g = outerRef.current
    if (!g) return
    const t = scroll.offset                          // 0 ~ 1
    g.position.x = -3 * Math.cos(t * Math.PI * 2)  // 왼→오→왼
    g.position.y = Math.sin(t * Math.PI * 2) * 0.5 // 살짝 위아래 궤적
    g.rotation.y = t * Math.PI * 2                  // 천천히 한 바퀴 회전
  })

  useEffect(() => {
    const g = innerRef.current
    if (!g) return

    new OBJLoader().load('/coding-drone.obj', (obj) => {
      obj.traverse((c) => {
        if (c instanceof THREE.Mesh) {
          ;(c.material as THREE.Material).dispose()
          c.material = new THREE.MeshStandardMaterial({
            color: '#5b8dee',
            metalness: 0.8,
            roughness: 0.2,
            side: THREE.DoubleSide,
          })
        }
      })
      const box   = new THREE.Box3().setFromObject(obj)
      const ctr   = box.getCenter(new THREE.Vector3())
      const size  = box.getSize(new THREE.Vector3())
      const scale = 3.5 / Math.max(size.x, size.y, size.z)
      obj.scale.setScalar(scale)
      obj.position.sub(ctr.multiplyScalar(scale))
      g.add(obj)
    })
  }, [])

  return (
    <group ref={outerRef}>
      <group ref={innerRef} />
    </group>
  )
}

// ─── HTML 텍스트 ───────────────────────────────────────────────────────────────
function Sections({ onBack }: { onBack: () => void }) {
  const left: React.CSSProperties = {
    position: 'absolute', left: 0, width: '46%',
    padding: '0 4% 0 8%', color: '#fff', pointerEvents: 'none',
  }
  const tag: React.CSSProperties = {
    color: '#60a5fa', fontSize: '0.7rem', letterSpacing: '0.3em',
    textTransform: 'uppercase' as const, marginBottom: '0.7rem',
  }

  return (
    <Scroll html>
      {/* S1 Hero */}
      <div style={{ ...left, top: '18vh' }}>
        <p style={tag}>BRC-105</p>
        <h1 style={{ fontSize: 'clamp(3rem,7vw,5rem)', fontWeight: 900, margin: '0 0 1rem', lineHeight: 1.05 }}>
          코딩<br />드론
        </h1>
        <p style={{ color: '#475569', fontSize: '0.88rem' }}>스크롤 ↓</p>
      </div>

      {/* S2 스펙 */}
      <div style={{ ...left, top: 'calc(100vh + 18vh)' }}>
        <p style={tag}>Performance</p>
        <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 0.8rem' }}>고속 프로펠러</h2>
        <p style={{ color: '#94a3b8', lineHeight: 1.8, fontSize: '0.88rem' }}>
          4축 안정화 시스템으로 초보자도 쉽게 조종 가능한 안정적 비행.
        </p>
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem' }}>
          {[['6.5 m/s', '속도'], ['10 min', '비행시간'], ['30 m', '거리']].map(([v, l]) => (
            <div key={l}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>{v}</div>
              <div style={{ color: '#475569', fontSize: '0.68rem', marginTop: '0.2rem' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* S3 CTA */}
      <div style={{
        position: 'absolute', top: 'calc(200vh + 18vh)',
        left: 0, width: '100vw', display: 'flex',
        flexDirection: 'column', alignItems: 'center', gap: '1rem',
        pointerEvents: 'auto', color: '#fff',
      }}>
        <p style={tag}>Get Started</p>
        <h2 style={{ fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 800, margin: 0, textAlign: 'center' }}>
          코딩을 날려보세요
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.88rem' }}>드론으로 시작하는 새로운 코딩 경험</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button style={{ padding: '0.8rem 2rem', borderRadius: '9999px', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}>
            제품 보러가기 →
          </button>
          <button onClick={onBack} style={{ padding: '0.8rem 1.5rem', borderRadius: '9999px', border: '1px solid #1e293b', background: 'transparent', color: '#475569', cursor: 'pointer', fontSize: '0.88rem' }}>
            뷰어로
          </button>
        </div>
      </div>
    </Scroll>
  )
}

// ─── export ───────────────────────────────────────────────────────────────────
export function LandingPage({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#060d1a' }}>
      <button onClick={onBack} style={{
        position: 'fixed', top: '1.2rem', right: '1.2rem', zIndex: 100,
        background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
        color: '#64748b', padding: '0.4rem 0.9rem', borderRadius: '0.5rem',
        cursor: 'pointer', fontSize: '0.8rem',
      }}>
        ← 뷰어
      </button>

      <Canvas
        camera={{ position: [-1, 0.8, 8], fov: 50 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ preserveDrawingBuffer: true }}
      >
        <color attach="background" args={['#060d1a']} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={2} />
        <directionalLight position={[-5, -5, -5]} intensity={0.4} color="#3355ff" />
        <Environment preset="city" />

        <ScrollControls pages={3} damping={0.25}>
          <DroneModel />
          <Sections onBack={onBack} />
        </ScrollControls>
      </Canvas>
    </div>
  )
}
