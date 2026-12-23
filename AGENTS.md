# AGENTS.md — 업무 말투 변환기 프로젝트 가이드

이 문서는 `C:\vibeCoding` 프로젝트의 구조와 개요, 그리고 **Antigravity**가 이 저장소에서 개발·수정·검증을 수행할 때 반드시 지켜야 할 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **프로젝트명**: 업무 말투 변환기 (One Day 바이브 코딩 프로젝트)
- **목적**: 사용자가 입력한 원문을 수신 대상에 맞는 적절한 비즈니스 업무 말투로 자동 변환하는 웹 서비스
- **현재 상태**: 기획 문서(`개요서_업무말투변환기.md`, `PRD_업무말투변환기.md`) 및 개발 환경 기초 설정(`.agents/`, `package.json`, `.gitignore`, `.env`)이 구성된 초기 단계이며, `backend/` 및 `frontend/` 구현이 예정되어 있습니다.

### 기술 스택

| 영역 | 기술 | 비고 |
|------|------|------|
| 프론트엔드 | HTML5 / CSS3 / Vanilla JavaScript (ES6+) | 프레임워크 미사용 |
| 백엔드 | Python 3.11+ / FastAPI / Uvicorn / Pydantic | Swagger UI(`/docs`) 제공 |
| AI 연동 | LangChain (`langchain`, `langchain-upstage`) | Upstage Solar-Pro4 모델 사용 |
| 환경 변수 | `python-dotenv` | `.env` 내 `UPSTAGE_API_KEY` 관리 |
| 테스트/자동화 | Playwright (`@playwright/test` `^1.66.1`) | E2E 및 브라우저 검증 |
| 배포 | GitHub / Vercel | 프론트엔드·백엔드 연동 배포 |

---

## 2. 프로젝트 구조

### 현재 루트 구성

```text
C:\vibeCoding\
├── .agents/
│   ├── mcp_config.json                  # MCP 서버 설정 (github, context7, playwright)
│   └── skills/
│       ├── frontend-design/SKILL.md     # UI/프론트엔드 디자인 가이드 스킬
│       └── karpathy-guidelines/SKILL.md # 간결·정확한 코딩 원칙 스킬
├── node_modules/                        # Node.js 의존성 (@playwright/test)
├── .env                                 # API 키 등 민감 환경변수 (읽기/출력/커밋 금지)
├── .gitignore                           # Git 제외 목록
├── package.json                         # @playwright/test (^1.66.1)
├── package-lock.json
├── 개요서_업무말투변환기.md                # 프로그램 개요 및 실습 범위
├── PRD_업무말투변환기.md                  # 상세 요구사항, API 명세, 구현 순서
└── VibeCoding with Antigravity.docx     # 참고 문서
```

### 목표 구현 구조 (`PRD_업무말투변환기.md` 기준)

```text
├── .venv/                               # Python 가상환경
├── backend/
│   ├── main.py                          # FastAPI 앱, CORS, 정적 파일(index.html) 라우팅
│   ├── routers/convert.py               # POST /api/convert 라우터
│   ├── services/tone_converter.py       # LangChain + Solar-Pro4 연동 로직
│   ├── prompts/templates.py             # 수신 대상(4종)별 프롬프트 템플릿
│   ├── models/schemas.py                # Pydantic 요청/응답 스키마
│   └── requirements.txt                 # Python 의존성 (최신 버전 명시)
└── frontend/
    ├── index.html                       # 메인 화면
    ├── css/style.css                    # 스타일시트
    └── js/app.js                        # API 호출 및 UI 인터랙션
```

---

## 3. 핵심 기능 및 API 명세 요약

- **핵심 기능 (필수 범위)**:
  - `F-01` 원문 텍스트 입력
  - `F-02` 수신 대상 선택: `boss`(상사/임원), `colleague`(타팀 동료), `client`(고객/외부), `team`(팀 내 동료)
  - `F-03` 말투 변환 처리 (`FastAPI` → `LangChain` → `Solar-Pro4`)
  - `F-04` 변환 결과 출력, `F-05` 로딩 상태 표시, `F-06` 클립보드 복사
- **범위 제외 (구현 금지)**: 로그인/회원 기능, 변환 이력 DB 저장, 과도한 에러 재시도 로직 등 PRD 범위를 벗어나는 기능
- **엔드포인트**:
  - `GET /health` → `{ "status": "ok" }`
  - `POST /api/convert` → 요청 `{ "text": string, "target_audience": "boss" | "colleague" | "client" | "team" }`, 응답 `{ "converted_text": string, "target_audience": string, "original_text": string }`

---

## 4. Antigravity 준수 규칙

### 4-1. 바이브 코딩 3원칙
1. **완료 기준 먼저**: `PRD_업무말투변환기.md`의 완료 체크리스트와 요청된 범위 내 기능만 구현합니다. 요청하지 않은 기능(인증, DB, 불필요한 추상화 등)을 임의로 추가하지 않습니다.
2. **조사 먼저, 구현 나중**: `langchain-upstage`, `fastapi` 등 외부 라이브러리나 API를 구현할 때는 먼저 최신 사용법과 버전을 확인(필요 시 `context7` MCP 활용)한 뒤 코드를 작성합니다.
3. **버그 분석 먼저, 수정 나중**: 오류 발생 시 임의로 코드를 수정하지 말고, 원인을 먼저 분석·설명한 뒤 수정을 진행합니다.

### 4-2. 코드 품질 및 스킬 활용
- `.agents/skills/karpathy-guidelines/SKILL.md`에 따라 요청된 범위에 집중한 최소한의 변경을 유지하고, 불필요한 중복이나 과잉 설계를 피합니다.
- 프론트엔드 UI 작업 시 `.agents/skills/frontend-design/SKILL.md`를 참고하되, 프레임워크를 추가하지 않고 순수 HTML/CSS/JS 구조를 유지합니다.

### 4-3. 보안 및 환경 관리
- **`.env` 파일 보호**: `.env` 파일의 내용을 읽거나, 터미널·응답에 출력하거나, Git에 스테이징/커밋하지 않습니다.
- **`.gitignore` 유지**: `.env`, `.venv/`, `__pycache__/`, `*.pyc`, `node_modules/` 등이 Git 추적에서 제외되도록 관리합니다.
- **패키지·명령 실행 주의**: 새로운 패키지 설치, 파괴적 Git 작업, 외부 배포 등은 사전 확인 후 진행합니다.

### 4-4. 검증 및 MCP 활용
- **MCP 도구**: `.agents/mcp_config.json`에 등록된 `context7`(문서/버전 확인), `playwright`(UI/API 동작 검증), `github` 서버를 목적에 맞게 활용합니다.
- **구현 후 검증**: 백엔드 구현 후 `uvicorn main:app --reload --port 8000`으로 기동하여 `/health`, `/docs`, `/api/convert` 동작을 확인하고, 프론트엔드 연동 후 화면 입력·변환·복사 흐름을 검증합니다.

## 5. 실행 및 테스트 (Running & Testing)

### 5.1. 환경 설정
```bash
# uv를 사용한 가상환경 생성 및 의존성 설치
uv venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
```

### 5.2. 백엔드 실행
```bash
cd backend
uvicorn main:app --reload --port 8000
```

### 5.3. 프론트엔드 확인
- `frontend/index.html`은 `http://localhost:8000` 으로 확인합니다. 
---

## 6. 보안 및 금지 사항 (Security & Restrictions)

- **API 키 보호**: `.env` 파일에 저장된 `UPSTAGE_API_KEY` 등이 코드에 노출되거나 커밋되지 않도록 주의합니다.
- **Git 조작**: `~/.gemini/AGENTS.md`에 명시된 Git 관련 금지 작업(강제 푸시, 히스토리 파괴 등)을 절대 수행하지 않습니다.
- **응답 언어**: 모든 설명과 주석은 **한국어**로 작성합니다.
---

### 7. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기
* 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
* 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
* `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.

## 8. Plan 수립한 결과를 plans/ 폴더에 md 형식으로 저장하세요.
* 단계별 구현을 요청하면 먼저 단계벌 plan makrdown 문서를 @plans/ 폴더 아래에 작성하세요.
* Plan을 작성하고 확인을 받으세요.