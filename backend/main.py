
from fastapi import FastAPI

from routers.courses import router as courses_router


app = FastAPI(
    title="Plataforma Educativa",
    description="API para la plataforma educativa universitaria",
    version="1.0.0"
)


@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido a la API de la Plataforma Educativa",
        "estado": "Funcionando correctamente"
    }


app.include_router(courses_router)
