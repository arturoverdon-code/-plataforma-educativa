
from typing import Any, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from database import get_db
from models.lesson import Lesson
from models.unit import Unit
from models.course_teacher import CourseTeacher
from models.user import User
from models.resource import Resource
from models.exercise import Exercise
from models.exercise_option import ExerciseOption
from models.exercise_attempt import ExerciseAttempt
from models.assessment_exercise import AssessmentExercise
from models.assessment_answer import AssessmentAnswer
from models.lesson_progress import LessonProgress
from services.auth_dependencies import get_current_teacher


router = APIRouter(
    prefix="/lessons",
    tags=["Lecciones"]
)


# ==========================================
# ESQUEMAS
# ==========================================

class LessonCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    status: Literal["draft", "published"] = "draft"

    @field_validator("title")
    @classmethod
    def validar_titulo(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("El título no puede estar vacío")

        return value


class LessonUpdateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    content: Optional[str] = None
    content_json: Any = None
    status: Literal["draft", "published"]

    @field_validator("title")
    @classmethod
    def validar_titulo(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("El título no puede estar vacío")

        return value


class LessonReorderRequest(BaseModel):
    lesson_ids: list[int] = Field(min_length=1)


# ==========================================
# FUNCIONES AUXILIARES
# ==========================================

def obtener_unidad_autorizada(id_unit, usuario, db):

    unidad = db.query(Unit).filter(
        Unit.id_unit == id_unit
    ).first()

    if unidad is None:
        raise HTTPException(
            status_code=404,
            detail="Unidad no encontrada"
        )

    if usuario.role != "admin":

        asignacion = db.query(CourseTeacher).filter(
            CourseTeacher.id_course == unidad.id_course,
            CourseTeacher.id_teacher == usuario.id_user
        ).first()

        if asignacion is None:
            raise HTTPException(
                status_code=403,
                detail="No tienes permiso para modificar esta unidad"
            )

    return unidad


def obtener_leccion_autorizada(id_lesson, usuario, db):

    leccion = db.query(Lesson).filter(
        Lesson.id_lesson == id_lesson
    ).first()

    if leccion is None:
        raise HTTPException(
            status_code=404,
            detail="Lección no encontrada"
        )

    obtener_unidad_autorizada(
        leccion.id_unit,
        usuario,
        db
    )

    return leccion


# ==========================================
# CONSULTAR LECCIONES
# ==========================================

@router.get("/unit/{id_unit}")
def obtener_lecciones(
    id_unit: int,
    db: Session = Depends(get_db)
):
    lecciones = (
        db.query(Lesson)
        .filter(
            Lesson.id_unit == id_unit,
            Lesson.status == "published"
        )
        .order_by(Lesson.position)
        .all()
    )

    return [
        {
            "id_lesson": leccion.id_lesson,
            "id_unit": leccion.id_unit,
            "title": leccion.title,
            "position": leccion.position,
            "status": leccion.status
        }
        for leccion in lecciones
    ]


@router.get("/unit/{id_unit}/manage")
def obtener_lecciones_administrativas(
    id_unit: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    obtener_unidad_autorizada(
        id_unit,
        usuario,
        db
    )

    lecciones = (
        db.query(Lesson)
        .filter(Lesson.id_unit == id_unit)
        .order_by(Lesson.position)
        .all()
    )

    return [
        {
            "id_lesson": leccion.id_lesson,
            "id_unit": leccion.id_unit,
            "title": leccion.title,
            "position": leccion.position,
            "status": leccion.status
        }
        for leccion in lecciones
    ]


# ==========================================
# CREAR LECCIÓN
# ==========================================

@router.post("/unit/{id_unit}")
def crear_leccion(
    id_unit: int,
    datos: LessonCreateRequest,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    obtener_unidad_autorizada(
        id_unit,
        usuario,
        db
    )

    ultima_posicion = db.query(Lesson).filter(
        Lesson.id_unit == id_unit
    ).count()

    nueva_leccion = Lesson(
        id_unit=id_unit,
        title=datos.title,
        position=ultima_posicion + 1,
        status=datos.status
    )

    try:
        db.add(nueva_leccion)
        db.commit()
        db.refresh(nueva_leccion)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No se pudo crear la lección"
        )

    return {
        "id_lesson": nueva_leccion.id_lesson,
        "id_unit": nueva_leccion.id_unit,
        "title": nueva_leccion.title,
        "position": nueva_leccion.position,
        "status": nueva_leccion.status
    }


# ==========================================
# CONSULTAR CONTENIDO DE UNA LECCIÓN
# ==========================================

@router.get("/{id_lesson}")
def obtener_leccion(
    id_lesson: int,
    db: Session = Depends(get_db)
):
    leccion = (
        db.query(Lesson)
        .filter(
            Lesson.id_lesson == id_lesson,
            Lesson.status == "published"
        )
        .first()
    )

    if leccion is None:
        raise HTTPException(
            status_code=404,
            detail="Lección no encontrada"
        )

    return {
        "id_lesson": leccion.id_lesson,
        "id_unit": leccion.id_unit,
        "title": leccion.title,
        "content": leccion.content,
        "content_json": leccion.content_json,
        "position": leccion.position,
        "status": leccion.status
    }


@router.get("/{id_lesson}/manage")
def obtener_leccion_administrativa(
    id_lesson: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    leccion = obtener_leccion_autorizada(
        id_lesson,
        usuario,
        db
    )

    return {
        "id_lesson": leccion.id_lesson,
        "id_unit": leccion.id_unit,
        "title": leccion.title,
        "content": leccion.content,
        "content_json": leccion.content_json,
        "position": leccion.position,
        "status": leccion.status
    }


# ==========================================
# ACTUALIZAR LECCIÓN
# ==========================================

@router.put("/{id_lesson}/manage")
def actualizar_leccion(
    id_lesson: int,
    datos: LessonUpdateRequest,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    leccion = obtener_leccion_autorizada(
        id_lesson,
        usuario,
        db
    )

    leccion.title = datos.title
    leccion.content = datos.content
    leccion.content_json = datos.content_json
    leccion.status = datos.status

    try:
        db.commit()
        db.refresh(leccion)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No se pudieron guardar los cambios de la lección"
        )

    return {
        "mensaje": "Lección actualizada correctamente",
        "id_lesson": leccion.id_lesson,
        "title": leccion.title,
        "status": leccion.status
    }


# ==========================================
# ELIMINAR LECCIÓN
# ==========================================

@router.delete("/{id_lesson}")
def eliminar_leccion(
    id_lesson: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    leccion = obtener_leccion_autorizada(
        id_lesson,
        usuario,
        db
    )

    id_unit = leccion.id_unit

    ejercicios = db.query(Exercise).filter(
        Exercise.id_lesson == id_lesson
    ).all()

    exercise_ids = [
        ejercicio.id_exercise
        for ejercicio in ejercicios
    ]

    # --------------------------------------
    # PROTEGER EVALUACIONES
    # --------------------------------------

    if exercise_ids:

        ejercicios_en_evaluaciones = db.query(
            AssessmentExercise
        ).filter(
            AssessmentExercise.id_exercise.in_(exercise_ids)
        ).first()

        if ejercicios_en_evaluaciones is not None:
            raise HTTPException(
                status_code=409,
                detail=(
                    "No se puede eliminar esta lección porque "
                    "contiene ejercicios asociados a evaluaciones"
                )
            )

        respuestas_evaluacion = db.query(
            AssessmentAnswer
        ).filter(
            AssessmentAnswer.id_exercise.in_(exercise_ids)
        ).first()

        if respuestas_evaluacion is not None:
            raise HTTPException(
                status_code=409,
                detail=(
                    "No se puede eliminar esta lección porque "
                    "existen respuestas de estudiantes en evaluaciones "
                    "relacionadas con sus ejercicios"
                )
            )

    # --------------------------------------
    # ELIMINAR DEPENDENCIAS
    # --------------------------------------

    try:

        if exercise_ids:

            # Eliminar intentos individuales.
            db.query(ExerciseAttempt).filter(
                ExerciseAttempt.id_exercise.in_(exercise_ids)
            ).delete(
                synchronize_session=False
            )

            # Eliminar opciones de los ejercicios.
            db.query(ExerciseOption).filter(
                ExerciseOption.id_exercise.in_(exercise_ids)
            ).delete(
                synchronize_session=False
            )

        # Eliminar recursos de la lección.
        db.query(Resource).filter(
            Resource.id_lesson == id_lesson
        ).delete(
            synchronize_session=False
        )

        # Eliminar progreso de los estudiantes.
        db.query(LessonProgress).filter(
            LessonProgress.id_lesson == id_lesson
        ).delete(
            synchronize_session=False
        )

        # Eliminar ejercicios.
        if exercise_ids:
            db.query(Exercise).filter(
                Exercise.id_lesson == id_lesson
            ).delete(
                synchronize_session=False
            )

        # Eliminar la lección.
        db.delete(leccion)
        db.flush()

        # ----------------------------------
        # REORGANIZAR POSICIONES
        # ----------------------------------

        lecciones_restantes = (
            db.query(Lesson)
            .filter(Lesson.id_unit == id_unit)
            .order_by(Lesson.position)
            .all()
        )

        # Posiciones temporales para evitar
        # conflictos con restricciones UNIQUE.
        for indice, leccion_restante in enumerate(
            lecciones_restantes,
            start=1
        ):
            leccion_restante.position = -indice

        db.flush()

        # Asignar posiciones definitivas.
        for posicion, leccion_restante in enumerate(
            lecciones_restantes,
            start=1
        ):
            leccion_restante.position = posicion

        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No se pudo eliminar la lección"
        )

    return {
        "mensaje": "Lección eliminada correctamente",
        "id_lesson": id_lesson,
        "id_unit": id_unit
    }


# ==========================================
# REORDENAR LECCIONES
# ==========================================

@router.put("/unit/{id_unit}/reorder")
def reordenar_lecciones(
    id_unit: int,
    datos: LessonReorderRequest,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    obtener_unidad_autorizada(
        id_unit,
        usuario,
        db
    )

    lecciones = (
        db.query(Lesson)
        .filter(Lesson.id_unit == id_unit)
        .order_by(Lesson.position)
        .all()
    )

    ids_actuales = {
        leccion.id_lesson
        for leccion in lecciones
    }

    ids_recibidos = datos.lesson_ids

    if len(ids_recibidos) != len(set(ids_recibidos)):
        raise HTTPException(
            status_code=400,
            detail="La lista contiene lecciones duplicadas"
        )

    if set(ids_recibidos) != ids_actuales:
        raise HTTPException(
            status_code=400,
            detail="Debes enviar todas las lecciones de la unidad"
        )

    try:
        # Posiciones temporales para evitar conflictos
        # con posibles restricciones UNIQUE.
        for indice, leccion in enumerate(lecciones, start=1):
            leccion.position = -indice

        db.flush()

        lecciones_por_id = {
            leccion.id_lesson: leccion
            for leccion in lecciones
        }

        for posicion, id_lesson in enumerate(ids_recibidos, start=1):
            lecciones_por_id[id_lesson].position = posicion

        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No se pudieron reorganizar las lecciones"
        )

    return {
        "mensaje": "Lecciones reorganizadas correctamente",
        "lesson_ids": ids_recibidos
    }
