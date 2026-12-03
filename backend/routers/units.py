
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from database import get_db

from models.unit import Unit
from models.lesson import Lesson
from models.resource import Resource
from models.lesson_progress import LessonProgress
from models.exercise import Exercise
from models.exercise_option import ExerciseOption
from models.exercise_attempt import ExerciseAttempt
from models.assessment_exercise import AssessmentExercise
from models.assessment_answer import AssessmentAnswer

from models.course import Course
from models.course_teacher import CourseTeacher
from models.user import User

from services.auth_dependencies import get_current_teacher


router = APIRouter(
    prefix="/units",
    tags=["Unidades"]
)


# ==========================================
# ESQUEMAS
# ==========================================

class UnitCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None

    @field_validator("title")
    @classmethod
    def validar_titulo(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("El título de la unidad no puede estar vacío")

        return value


class UnitUpdateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None

    @field_validator("title")
    @classmethod
    def validar_titulo(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("El título de la unidad no puede estar vacío")

        return value


class UnitReorderRequest(BaseModel):
    unit_ids: list[int] = Field(min_length=1)


# ==========================================
# FUNCIONES AUXILIARES
# ==========================================

def obtener_curso_autorizado(id_course, usuario, db):

    curso = db.query(Course).filter(
        Course.id_course == id_course
    ).first()

    if curso is None:
        raise HTTPException(
            status_code=404,
            detail="Curso no encontrado"
        )

    if usuario.role != "admin":

        asignacion = db.query(CourseTeacher).filter(
            CourseTeacher.id_course == id_course,
            CourseTeacher.id_teacher == usuario.id_user
        ).first()

        if asignacion is None:
            raise HTTPException(
                status_code=403,
                detail="No tienes permiso para modificar este curso"
            )

    return curso


def obtener_unidad_autorizada(id_unit, usuario, db):

    unidad = db.query(Unit).filter(
        Unit.id_unit == id_unit
    ).first()

    if unidad is None:
        raise HTTPException(
            status_code=404,
            detail="Unidad no encontrada"
        )

    obtener_curso_autorizado(
        unidad.id_course,
        usuario,
        db
    )

    return unidad


# ==========================================
# CONSULTAR UNIDADES
# ==========================================

@router.get("/course/{id_course}")
def obtener_unidades(
    id_course: int,
    db: Session = Depends(get_db)
):
    curso = db.query(Course).filter(
        Course.id_course == id_course,
        Course.status == "published"
    ).first()

    if curso is None:
        raise HTTPException(
            status_code=404,
            detail="Curso no encontrado"
        )

    unidades = (
        db.query(Unit)
        .filter(Unit.id_course == id_course)
        .order_by(Unit.position)
        .all()
    )

    resultado = []

    for unidad in unidades:

        total_lecciones = db.query(Lesson).filter(
            Lesson.id_unit == unidad.id_unit,
            Lesson.status == "published"
        ).count()

        resultado.append({
            "id_unit": unidad.id_unit,
            "id_course": unidad.id_course,
            "title": unidad.title,
            "description": unidad.description,
            "position": unidad.position,
            "total_lessons": total_lecciones
        })

    return resultado


@router.get("/course/{id_course}/manage")
def obtener_unidades_administrativas(
    id_course: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    obtener_curso_autorizado(
        id_course,
        usuario,
        db
    )

    unidades = (
        db.query(Unit)
        .filter(Unit.id_course == id_course)
        .order_by(Unit.position)
        .all()
    )

    resultado = []

    for unidad in unidades:

        total_lecciones = db.query(Lesson).filter(
            Lesson.id_unit == unidad.id_unit
        ).count()

        resultado.append({
            "id_unit": unidad.id_unit,
            "id_course": unidad.id_course,
            "title": unidad.title,
            "description": unidad.description,
            "position": unidad.position,
            "total_lessons": total_lecciones
        })

    return resultado


# ==========================================
# CREAR UNIDAD
# ==========================================

@router.post("/course/{id_course}")
def crear_unidad(
    id_course: int,
    datos: UnitCreateRequest,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    obtener_curso_autorizado(
        id_course,
        usuario,
        db
    )

    ultima_posicion = db.query(Unit).filter(
        Unit.id_course == id_course
    ).count()

    nueva_unidad = Unit(
        id_course=id_course,
        title=datos.title,
        description=datos.description,
        position=ultima_posicion + 1
    )

    try:
        db.add(nueva_unidad)
        db.commit()
        db.refresh(nueva_unidad)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No se pudo crear la unidad"
        )

    return {
        "id_unit": nueva_unidad.id_unit,
        "id_course": nueva_unidad.id_course,
        "title": nueva_unidad.title,
        "description": nueva_unidad.description,
        "position": nueva_unidad.position
    }


# ==========================================
# EDITAR UNIDAD
# ==========================================

@router.put("/{id_unit}")
def actualizar_unidad(
    id_unit: int,
    datos: UnitUpdateRequest,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    unidad = obtener_unidad_autorizada(
        id_unit,
        usuario,
        db
    )

    unidad.title = datos.title
    unidad.description = datos.description

    try:
        db.commit()
        db.refresh(unidad)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No se pudo actualizar la unidad"
        )

    return {
        "id_unit": unidad.id_unit,
        "id_course": unidad.id_course,
        "title": unidad.title,
        "description": unidad.description,
        "position": unidad.position
    }


# ==========================================
# ELIMINAR UNIDAD
# ==========================================

@router.delete("/{id_unit}")
def eliminar_unidad(
    id_unit: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    unidad = obtener_unidad_autorizada(
        id_unit,
        usuario,
        db
    )

    id_course = unidad.id_course

    try:
        # Obtener las lecciones de la unidad.
        lesson_ids = [
            lesson.id_lesson
            for lesson in db.query(Lesson.id_lesson).filter(
                Lesson.id_unit == id_unit
            ).all()
        ]

        # Obtener los ejercicios de esas lecciones.
        exercise_ids = []

        if lesson_ids:
            exercise_ids = [
                exercise.id_exercise
                for exercise in db.query(Exercise.id_exercise).filter(
                    Exercise.id_lesson.in_(lesson_ids)
                ).all()
            ]

        # Eliminar respuestas de evaluaciones relacionadas
        # con los ejercicios de esta unidad.
        if exercise_ids:
            db.query(AssessmentAnswer).filter(
                AssessmentAnswer.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

            # Eliminar intentos individuales de ejercicios.
            db.query(ExerciseAttempt).filter(
                ExerciseAttempt.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

            # Eliminar asociaciones con evaluaciones.
            # No se eliminan las evaluaciones.
            db.query(AssessmentExercise).filter(
                AssessmentExercise.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

            # Eliminar opciones de respuesta.
            db.query(ExerciseOption).filter(
                ExerciseOption.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

        # Eliminar recursos de las lecciones.
        if lesson_ids:
            db.query(Resource).filter(
                Resource.id_lesson.in_(lesson_ids)
            ).delete(synchronize_session=False)

            # Eliminar progreso de los estudiantes.
            db.query(LessonProgress).filter(
                LessonProgress.id_lesson.in_(lesson_ids)
            ).delete(synchronize_session=False)

            # Eliminar ejercicios.
            if exercise_ids:
                db.query(Exercise).filter(
                    Exercise.id_exercise.in_(exercise_ids)
                ).delete(synchronize_session=False)

            # Eliminar lecciones.
            db.query(Lesson).filter(
                Lesson.id_lesson.in_(lesson_ids)
            ).delete(synchronize_session=False)

        # Eliminar la unidad.
        db.delete(unidad)
        db.flush()

        # Reorganizar las posiciones de las unidades restantes.
        unidades_restantes = (
            db.query(Unit)
            .filter(Unit.id_course == id_course)
            .order_by(Unit.position)
            .all()
        )

        # Usar posiciones temporales para evitar conflictos
        # con la restricción UNIQUE(id_course, position).
        for indice, otra_unidad in enumerate(
            unidades_restantes,
            start=1
        ):
            otra_unidad.position = -indice

        db.flush()

        for posicion, otra_unidad in enumerate(
            unidades_restantes,
            start=1
        ):
            otra_unidad.position = posicion

        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No se pudo eliminar la unidad y su contenido"
        )

    return {
        "mensaje": "Unidad y su contenido eliminados correctamente",
        "id_unit": id_unit
    }


# ==========================================
# REORDENAR UNIDADES
# ==========================================

@router.put("/course/{id_course}/reorder")
def reordenar_unidades(
    id_course: int,
    datos: UnitReorderRequest,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    obtener_curso_autorizado(
        id_course,
        usuario,
        db
    )

    unidades = (
        db.query(Unit)
        .filter(Unit.id_course == id_course)
        .order_by(Unit.position)
        .all()
    )

    ids_actuales = {unidad.id_unit for unidad in unidades}
    ids_recibidos = datos.unit_ids

    if len(ids_recibidos) != len(set(ids_recibidos)):
        raise HTTPException(
            status_code=400,
            detail="La lista contiene unidades duplicadas"
        )

    if set(ids_recibidos) != ids_actuales:
        raise HTTPException(
            status_code=400,
            detail="Debes enviar todas las unidades del curso"
        )

    try:
        for indice, unidad in enumerate(unidades, start=1):
            unidad.position = -indice

        db.flush()

        unidades_por_id = {
            unidad.id_unit: unidad
            for unidad in unidades
        }

        for posicion, id_unit in enumerate(ids_recibidos, start=1):
            unidades_por_id[id_unit].position = posicion

        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="No se pudo reorganizar las unidades"
        )

    return {
        "mensaje": "Unidades reorganizadas correctamente",
        "unit_ids": ids_recibidos
    }
