"""FastAPI router for AI-generated promotional content ideas."""

import os
from io import BytesIO
from typing import Optional

from fastapi import APIRouter, File, Form, Request, UploadFile
from fastapi.responses import JSONResponse
from PIL import Image, UnidentifiedImageError

from content_ideas_service import (
    GEMINI_MODEL,
    MAX_IMAGE_SIZE_MB,
    GeminiServiceError,
    generate_content_ideas,
)

router = APIRouter(prefix="/api/v1/content-ideas", tags=["Content Ideas"])

ALLOWED_IMAGE_MIME_TYPES = {
    "image/jpeg": "image/jpeg",
    "image/jpg": "image/jpeg",
    "image/png": "image/png",
    "image/webp": "image/webp",
    "image/gif": "image/gif",
}


def _error(
    status_code: int,
    message: str,
    error_code: str,
    detail: Optional[str] = None,
) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "error_code": error_code,
            "message": message,
            "detail": detail,
        },
    )


def _require_service_token(request: Request) -> Optional[JSONResponse]:
    expected = os.getenv("STARBUD_SERVICE_TOKEN", "").strip()
    if not expected:
        return None
    token = (
        request.headers.get("x-service-token")
        or request.headers.get("x-chatbot-token")
        or ""
    ).strip()
    if token != expected:
        return _error(
            401,
            "Token layanan AI tidak valid.",
            "UNAUTHORIZED",
        )
    return None


def _validate_image_file(file: UploadFile, content: bytes) -> str:
    if not content:
        raise GeminiServiceError(
            message="File gambar tidak boleh kosong.",
            error_code="EMPTY_FILE",
            status_code=400,
        )

    if len(content) > MAX_IMAGE_SIZE_MB * 1024 * 1024:
        raise GeminiServiceError(
            message=f"Ukuran gambar melebihi batas maksimal {MAX_IMAGE_SIZE_MB} MB.",
            error_code="FILE_TOO_LARGE",
            status_code=400,
        )

    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_IMAGE_MIME_TYPES:
        raise GeminiServiceError(
            message="Format file tidak didukung. Gunakan gambar JPG, PNG, WEBP, atau GIF.",
            error_code="INVALID_FILE_TYPE",
            status_code=400,
            detail=f"content_type={content_type}",
        )

    try:
        with Image.open(BytesIO(content)) as img:
            img.verify()
    except (UnidentifiedImageError, OSError) as exc:
        raise GeminiServiceError(
            message="File yang diunggah bukan gambar yang valid atau rusak.",
            error_code="INVALID_IMAGE",
            status_code=400,
            detail=str(exc),
        ) from exc

    return ALLOWED_IMAGE_MIME_TYPES[content_type]


@router.get("/health", summary="Cek layanan ide konten")
async def content_ideas_health():
    return {
        "status": "ok",
        "service": "ai-generate-ide-konten",
        "model": GEMINI_MODEL,
        "api_key_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
    }


@router.post("/generate", summary="Generate caption dari gambar")
async def generate_content_endpoint(
    request: Request,
    image: UploadFile = File(..., description="Gambar JPG, PNG, WEBP, atau GIF"),
    brief: str = Form("", description="Brief promosi opsional"),
):
    auth_error = _require_service_token(request)
    if auth_error is not None:
        return auth_error

    if len(brief) > 1000:
        return _error(
            422,
            "Brief promosi maksimal 1000 karakter.",
            "VALIDATION_ERROR",
        )

    image_bytes = await image.read()

    try:
        mime_type = _validate_image_file(image, image_bytes)
        result = await generate_content_ideas(
            image_bytes=image_bytes,
            mime_type=mime_type,
            brief=brief,
        )
    except GeminiServiceError as exc:
        return _error(
            exc.status_code,
            exc.message,
            exc.error_code,
            exc.detail,
        )

    return {
        "success": True,
        "message": "Berhasil menghasilkan caption.",
        "data": {"caption": result["caption"]},
        "meta": {"model": result["model"]},
    }
