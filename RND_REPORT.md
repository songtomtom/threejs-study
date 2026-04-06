# 3D 모델 뷰어 + 모션 내러티브 R&D 보고서

**작성일**: 2026-04-06
**목적**: 웹 기반 3D 모델 뷰어 및 스크롤 모션 내러티브 기술 검증

---

## 1. 개요

React + Three.js 기반으로 웹 브라우저에서 3D 모델을 불러오고, 소재·색상·애니메이션을 실시간으로 제어할 수 있는 뷰어를 R&D 목적으로 구현했다. 추가로 스크롤 기반 모션 내러티브 랜딩 페이지 프로토타입을 제작했다.

---

## 2. 구현 기능 목록

### 2-1. 3D 모델 뷰어

| 기능 | 상태 | 설명 |
|------|------|------|
| 파일 드래그&드롭 | ✅ | .obj 지원 |
| 프리셋 버튼 | ✅ | 로컬 파일(coding-drone.obj) 원클릭 로드 |
| 자동 화면 맞춤 | ✅ | 모델 크기에 상관없이 항상 화면 중앙에 정규화 |
| 전체 색상 변경 | ✅ | 컬러 피커로 모델 전체 색상 적용 |
| 파트별 색상 변경 | ✅ | 최대 184개 메시 파트 개별 색상 지정 가능 |
| 재질 조정 | ✅ | 금속성(metalness) / 거칠기(roughness) 슬라이더 |
| 와이어프레임 모드 | ✅ | 토글 |
| 자동 회전 | ✅ | 토글 |
| 그리드 바닥 | ✅ | 토글 |
| Y축 반전 | ✅ | 모델 상하 반전 (토글) |
| PNG 내보내기 | ✅ | 현재 뷰어 화면 PNG 다운로드 |
| OBJ Y-Flip 패치 저장 | ✅ | Y축 반전된 OBJ 파일 다운로드 |
| STEP 파일 지원 | ⚠️ | 기술적으로 구현됨 (WebWorker + WASM), 속도 문제로 UI에서 제거 |
| .max 파일 지원 | ❌ | 3ds Max 독점 바이너리 포맷, 브라우저에서 파싱 불가 |

### 2-2. 랜딩 페이지 (모션 내러티브)

| 기능 | 상태 | 설명 |
|------|------|------|
| 스크롤 연동 3D 모션 | ✅ | 스크롤 위치에 따라 드론이 좌→우→좌 이동 |
| 3섹션 구성 | ✅ | Hero / 스펙 / CTA |
| 드론 자동 회전 | ✅ | 스크롤에 따라 Y축 360도 회전 |
| 환경 조명 | ✅ | HDRI city 조명 적용 |
| HTML 오버레이 | ✅ | 3D 캔버스 위에 텍스트/버튼 레이어 |

---

## 3. 사용 라이브러리 상세

### Three.js `v0.183`
3D 렌더링의 핵심 엔진. WebGL을 직접 다루는 대신 카메라, 조명, 메시, 재질(Material) 등을 객체 단위로 추상화해 다룰 수 있게 해준다. OBJLoader 등 주요 포맷 파서가 내장되어 있다. (FBXLoader, GLTFLoader는 현재 미사용)
- 라이선스: MIT
- 링크: https://threejs.org

### @react-three/fiber `v9.5`
Three.js를 React 방식으로 선언적으로 사용할 수 있게 해주는 렌더러. `<mesh>`, `<group>`, `<directionalLight>` 같은 JSX 태그로 3D 씬을 구성하고, `useFrame`, `useThree` 같은 훅으로 렌더 루프와 씬 상태에 접근한다.
- 라이선스: MIT
- 링크: https://github.com/pmndrs/react-three-fiber

### @react-three/drei `v10.7`
@react-three/fiber 위에서 동작하는 유틸리티 컴포넌트 모음. 이번 프로젝트에서 사용한 주요 기능:
  - `OrbitControls` — 마우스 드래그/스크롤로 카메라 회전·이동·줌
  - `ScrollControls` — 스크롤 offset을 3D 씬에 연동
  - `Environment` — HDRI 이미지 기반 환경 조명 (city, studio 등 프리셋)
  - `Grid` — 바닥 그리드 렌더링
- 라이선스: MIT
- 링크: https://github.com/pmndrs/drei

### React `v19` + TypeScript `v5.9`
UI 상태 관리 및 컴포넌트 구조 담당. 파일 드롭, 컨트롤 패널, 페이지 전환 등 인터랙션 로직을 React 상태로 관리. TypeScript로 3D 관련 타입(Vector3, Material 등)을 명시해 오류를 사전에 방지.

### Vite `v8`
빌드 도구. 개발 중 HMR(Hot Module Replacement)으로 코드 저장 즉시 브라우저 반영. WASM 파일 서빙, 의존성 사전 번들링(optimizeDeps) 등 복잡한 설정을 최소한으로 처리.
- 라이선스: MIT

### Tailwind CSS `v4`
유틸리티 클래스 기반 CSS 프레임워크. 컨트롤 패널, 버튼, 레이아웃 등 UI 스타일링에 사용. v4부터 설정 파일 없이 Vite 플러그인만으로 동작.
- 라이선스: MIT

### occt-import-js `v0.0.23`
OpenCASCADE(오픈소스 CAD 커널)를 WebAssembly로 컴파일한 라이브러리. STEP 파일을 브라우저에서 직접 파싱해 Three.js가 읽을 수 있는 메시 데이터로 변환한다. 메인 스레드 블로킹을 막기 위해 Web Worker 내에서 실행.
- 라이선스: MIT
- 링크: https://github.com/kovacsv/occt-import-js
- 현황: 기술 검증 완료, 속도 이슈로 UI에서 비활성화

### @theatre/core + @theatre/r3f + @theatre/studio `v0.7.2`
타임라인 기반 키프레임 모션 제어 라이브러리. GUI 에디터(Studio)에서 마우스로 오브젝트 위치·회전을 직접 조작하고 키프레임을 찍어 애니메이션을 제작할 수 있다. 스크롤 위치를 타임라인 시간에 매핑하면 스크롤 모션 내러티브 구현에 활용 가능.
- 라이선스: Apache 2.0
- 링크: https://www.theatrejs.com
- 현황: 패키지 설치 및 기술 검토 완료. 번들러 호환 이슈로 현재 프로토타입에서는 코드 기반 애니메이션으로 대체

---

## 4. 기술 스택 요약

```
프레임워크    React 19 + TypeScript 5.9 + Vite 8
3D 렌더링    Three.js 0.183 (WebGL)
React 통합   @react-three/fiber 9.5
유틸리티     @react-three/drei 10.7
스타일       Tailwind CSS v4
모델 로더    OBJLoader (Three.js built-in, 현재 사용)
STEP 파서   occt-import-js 0.0.23 (WebAssembly)
모션 제어    @theatre/core · @theatre/r3f · @theatre/studio 0.7.2
```

---

## 4. 아키텍처

```
src/
├── App.tsx                    # 전체 상태 관리, 페이지 전환
├── pages/
│   └── LandingPage.tsx        # 스크롤 모션 내러티브
├── components/
│   ├── Viewer/
│   │   ├── ModelViewer.tsx    # Canvas 컨테이너, PNG 내보내기 핸들
│   │   └── ModelLoader.tsx    # 모델 로드, 머테리얼 적용, 자동 맞춤
│   └── UI/
│       ├── ControlPanel.tsx   # 컨트롤 패널 (색상, 슬라이더, 파트 리스트)
│       └── FileDropZone.tsx   # 드래그&드롭 영역
├── types/
│   └── model.ts               # ViewerOptions 타입 정의
└── utils/
    ├── fileHelpers.ts         # 파일 확장자 → 로더 타입 매핑
    ├── patchObj.ts            # OBJ Y-Flip 패치 다운로드
    ├── stepLoader.ts          # STEP 로더 (미사용)
    └── stepWorker.ts          # STEP WebWorker (미사용)
```

---

## 5. 주요 기술 검증 결과

### 5-1. 모델 포맷별 지원 가능성

#### OBJ — ✅ 지원 (현재 사용 포맷)

1980년대부터 사용된 가장 오래되고 범용적인 3D 포맷. 텍스트 파일로 구성되어 있어 사람이 직접 읽을 수 있다. 메시 파트마다 이름(`o`, `g` 태그)이 붙어 있어 파트별 색상 지정 같은 기능 구현이 쉽다. 단, 텍스처나 애니메이션 정보는 담지 못하며, 별도의 `.mtl` 파일로 머테리얼을 관리한다.

- **용도**: 단순 형상 교환, 파트 구조가 명확한 제품 모델
- **주의**: 한글 등 비ASCII 문자가 파트 이름에 포함될 경우 인코딩 깨짐 발생 가능

#### FBX — 제거

기술적으로 지원 가능하나 현재 프로젝트 범위에서 제외. 필요 시 재추가 가능.

#### GLTF / GLB — 제거

기술적으로 지원 가능하나 현재 프로젝트 범위에서 제외. 웹 배포 시 권장 포맷으로, 필요 시 재추가 가능. OBJ보다 로딩 속도가 빠르고 텍스처·애니메이션 일체형.

#### STEP (.stp / .step) — ⚠️ 조건부 지원

ISO 10303 규격의 엔지니어링용 포맷. CAD 소프트웨어(CATIA, SolidWorks, Fusion 360) 간 정밀 형상 데이터 교환에 사용된다. 단순 메시가 아닌 **수학적으로 정의된 곡면(NURBS)**을 저장하기 때문에 브라우저에서 렌더링하려면 메시로 변환(tessellation)하는 과정이 필요하다. 이 변환을 WebAssembly 기반의 `occt-import-js` 라이브러리로 구현했으나, 복잡한 모델일수록 변환에 수십 초가 소요된다.

- **용도**: 기계/제품 설계 데이터, 정밀 부품 도면
- **현황**: 기술 구현은 완료(Web Worker + WASM), 속도 문제로 현재 UI에서 비활성화
- **개선 방향**: 서버에서 사전 변환 후 GLTF로 제공하는 방식 권장

#### 3ds Max (.max) — ❌ 지원 불가

Autodesk 3ds Max의 고유 저장 포맷. 씬 전체(모델, 조명, 카메라, 플러그인 데이터 등)를 담는 **작업 파일**로, 공개된 파서나 변환 라이브러리가 존재하지 않는다. 브라우저는 물론 타 소프트웨어에서도 직접 열 수 없으며, 반드시 3ds Max에서 FBX 또는 OBJ로 **내보내기(Export)** 후 사용해야 한다.

- **용도**: 3ds Max 작업 저장용 (배포 포맷이 아님)
- **대안**: 3ds Max → FBX 또는 GLTF로 익스포트 후 업로드

### 5-2. 스크롤 모션 내러티브

- `@react-three/drei`의 `ScrollControls`로 스크롤 offset(0~1)을 실시간으로 읽어 3D 오브젝트에 적용
- `useFrame` 루프에서 매 프레임 위치/회전값을 계산 → 부드러운 애니메이션 구현
- HTML 텍스트와 3D 캔버스를 동일한 스크롤 컨텍스트에서 동기화 가능

### 5-3. Theatre.js (키프레임 기반 모션 제어) — 검토 완료

정밀한 타임라인 기반 모션이 필요한 경우 Theatre.js 도입 가능. 패키지 설치까지 완료했으나 CJS/ESM 호환성 이슈로 현재 프로토타입에서는 코드 기반 애니메이션으로 대체.

- **장점**: GUI로 키프레임 직접 편집, 디자이너/기획자가 코드 없이 모션 조정 가능
- **단점**: Vite와의 번들 호환성 설정 필요, 학습 비용

---

## 6. 프로토타입 실행 방법

```bash
cd react-3d-viewer
npm install
npm run dev
# → http://localhost:5173
```

- 상단 **"✦ 랜딩 페이지"** 버튼: 스크롤 모션 내러티브 확인
- 파일 드롭 또는 프리셋 버튼: 3D 뷰어 기능 확인
- 우측 컨트롤 패널: 색상, 재질, 파트별 색상 변경

---

## 8. 결론

웹 브라우저만으로 고품질 3D 모델 뷰어 및 스크롤 기반 모션 내러티브 구현이 가능함을 검증했다. 별도 플러그인이나 앱 설치 없이 URL 하나로 접근 가능하며, 제품 상세 페이지나 브랜드 스토리텔링 페이지에 즉시 적용할 수 있는 수준의 완성도를 확인했다.
