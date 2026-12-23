"""업무 말투 변환기 FastAPI 메인 애플리케이션."""

from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from routers import convert

app = FastAPI(title="업무 말투 변환기 API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 배포 시 실제 도메인으로 제한 권장
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(convert.router, prefix="/api")

_FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
if (_FRONTEND_DIR / "css").is_dir():
    app.mount("/css", StaticFiles(directory=_FRONTEND_DIR / "css"), name="css")
if (_FRONTEND_DIR / "js").is_dir():
    app.mount("/js", StaticFiles(directory=_FRONTEND_DIR / "js"), name="js")


@app.get("/health")
def health_check() -> dict[str, str]:
    """서버 상태 확인용 헬스 체크 엔드포인트."""
    return {"status": "ok"}


@app.get("/", include_in_schema=False)
def serve_index():
    """프론트엔드 메인 페이지(index.html)를 반환한다."""
    index_path = _FRONTEND_DIR / "index.html"
    if index_path.is_file():
        return FileResponse(index_path)
    return JSONResponse(
        content={"message": "프론트엔드(frontend/index.html)가 아직 생성되지 않았습니다."}
    )
