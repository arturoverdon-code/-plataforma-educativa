
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from services.auth_dependencies import get_current_teacher


router = APIRouter(
    prefix="/uploads",
    tags=["Archivos"]
)

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 5 * 1024 * 1024

IMAGE_SIGNATURES = {
    "image/jpeg": (b"\xff\xd8\xff", ".jpg"),
    "image/png": (b"\x89PNG\r\n\x1a\n", ".png"),
    "image/gif": (b"GIF87a", ".gif"),
    "image/webp": (b"RIFF", ".webp")
}


@router.post("/images")
async def subir_imagen(
    file: UploadFile = File(...),
    usuario=Depends(get_current_teacher)
):
    content_type = file.content_type

    if content_type not in IMAGE_SIGNATURES:
        raise HTTPException(
            status_code=400,
            detail="Formato de imagen no permitido"
        )

    contenido = await file.read(MAX_FILE_SIZE + 1)

    if not contenido:
        raise HTTPException(
            status_code=400,
            detail="El archivo está vacío"
        )

    if len(contenido) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="La imagen no puede superar los 5 MB"
        )

    firma, extension = IMAGE_SIGNATURES[content_type]

    if not contenido.startswith(firma):
        raise HTTPException(
            status_code=400,
            detail="El contenido del archivo no coincide con su formato"
        )

    if content_type == "image/webp":
        if contenido[8:12] != b"WEBP":
            raise HTTPException(
                status_code=400,
                detail="El archivo WebP no es válido"
            )

    nombre_archivo = f"{uuid4().hex}{extension}"
    ruta_archivo = UPLOAD_DIR / nombre_archivo

    try:
        ruta_archivo.write_bytes(contenido)
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="No se pudo guardar la imagen"
        )

    return {
        "mensaje": "Imagen cargada correctamente",
        "filename": nombre_archivo,
        "url": f"/uploads/{nombre_archivo}"
    }
