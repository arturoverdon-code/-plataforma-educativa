
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from routers.courses import router as courses_router
from routers.units import router as units_router
from routers.lessons import router as lessons_router
from routers.auth import router as auth_router
from routers.uploads import router as uploads_router
from routers.library_resources import router as library_resources_router
from routers.enrollments import router as enrollments_router


# Directorio para almacenar las imágenes
BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


app = FastAPI(
    title="Plataforma Educativa",
    description="API para la plataforma educativa universitaria",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Permitir consultar los archivos almacenados
app.mount(
    "/uploads",
    StaticFiles(directory=UPLOAD_DIR),
    name="uploads"
)


@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido a la API de la Plataforma Educativa",
        "estado": "Funcionando correctamente"
    }


app.include_router(auth_router)
app.include_router(courses_router)
app.include_router(units_router)
app.include_router(lessons_router)
app.include_router(uploads_router)
app.include_router(library_resources_router)
app.include_router(enrollments_router)
