"""말투 변환 API 라우터."""

from fastapi import APIRouter, HTTPException

from models.schemas import ConvertRequest, ConvertResponse
from services.tone_converter import convert_tone

router = APIRouter()


@router.post("/convert", response_model=ConvertResponse)
def convert_text(request: ConvertRequest) -> ConvertResponse:
    """원문 텍스트를 수신 대상에 맞는 업무 말투로 변환한다."""
    try:
        converted_text = convert_tone(request.text, request.target_audience)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="LLM API 호출 중 오류가 발생했습니다.",
        ) from exc

    return ConvertResponse(
        converted_text=converted_text,
        target_audience=request.target_audience,
        original_text=request.text,
    )
