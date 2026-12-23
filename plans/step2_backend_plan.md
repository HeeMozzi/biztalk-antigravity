# STEP 2. 백엔드 구현 계획

[PRD_업무말투변환기.md](file:///C:/vibeCoding/PRD_업무말투변환기.md)의 **8. 단계별 구현 순서 > STEP 2. 백엔드 구현**을 진행하기 위한 계획서입니다.

---

## 1. 사전 조사 결과 (원칙 2: 조사 먼저, 구현 나중)

- **Upstage 모델 ID 확인** ([Upstage Console Docs](https://console.upstage.ai/docs/getting-started)):
  - 공식 API 모델 식별자는 소문자 `"solar-pro4"`입니다.
- **LangChain 연동 방식 확인** (`langchain-upstage==0.7.7`):
  - `from langchain_upstage import ChatUpstage`
  - `from langchain_core.messages import SystemMessage, HumanMessage`
  - `python-dotenv`의 `load_dotenv()`로 `.env`의 `UPSTAGE_API_KEY`를 로드한 뒤 `ChatUpstage(model="solar-pro4")`를 생성하고 `invoke([SystemMessage(...), HumanMessage(...)])`로 호출합니다.

---

## 2. 구현 대상 및 순서

PRD 완료 체크리스트 범위 내의 기능만 구현하며, 로그인/DB/과도한 재시도 로직 등 범위 외 기능은 추가하지 않습니다.

1. **`backend/models/schemas.py`**
   - `ConvertRequest`: `text` (1자 이상 문자열 검증), `target_audience` (`Literal["boss", "colleague", "client", "team"]`)
   - `ConvertResponse`: `converted_text`, `target_audience`, `original_text`
2. **`backend/prompts/templates.py`**
   - 수신 대상 4종(`boss`, `colleague`, `client`, `team`)별 시스템 프롬프트 `PROMPTS` 정의
3. **`backend/services/tone_converter.py`**
   - `load_dotenv()`로 환경 변수 로드
   - `ChatUpstage(model="solar-pro4")` 호출 및 결과 텍스트 반환 함수 구현
4. **`backend/routers/convert.py`**
   - `POST /api/convert` 엔드포인트 구현 (요청 검증 및 LLM 호출 실패 시 500 응답 처리)
5. **`backend/main.py`**
   - FastAPI 앱 생성 및 CORS 설정
   - `GET /health` → `{ "status": "ok" }`
   - `convert.router` 등록 (`prefix="/api"`)
   - 정적 페이지(`frontend/index.html`) 및 `frontend/` 정적 리소스 라우팅 설정 (STEP 3에서 프론트엔드 파일 생성 전에도 서버 기동에 문제없도록 처리)

---

## 3. 검증 계획

1. `backend/` 디렉토리에서 `.venv` 가상환경으로 `uvicorn main:app --reload --port 8000` 기동
2. `GET /health` 응답(`{"status": "ok"}`) 및 `GET /docs` (Swagger UI) 접근 확인
3. `POST /api/convert` 요청 테스트 (정상 변환 `200 OK` 및 빈 텍스트 등 입력 오류 `422` 확인)

---

## 4. 문서 최신화 계획

- 구현 및 검증 완료 후 [PRD_업무말투변환기.md](file:///C:/vibeCoding/PRD_업무말투변환기.md)의 `2. 완료 체크리스트 > 백엔드` 항목들과 `8. 단계별 구현 순서 > STEP 2. 백엔드 구현`에 완료 체크(`[x]`)를 반영합니다.
