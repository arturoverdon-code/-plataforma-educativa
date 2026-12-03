
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db

from models.course import Course
from models.course_teacher import CourseTeacher
from models.user import User
from models.enrollment import Enrollment
from models.unit import Unit
from models.lesson import Lesson
from models.resource import Resource
from models.exercise import Exercise
from models.exercise_option import ExerciseOption
from models.exercise_attempt import ExerciseAttempt
from models.assessment import Assessment
from models.assessment_exercise import AssessmentExercise
from models.assessment_attempt import AssessmentAttempt
from models.assessment_answer import AssessmentAnswer
from models.lesson_progress import LessonProgress

from schemas.course import CourseCreate, CourseUpdate, CourseResponse
from services.auth_dependencies import get_current_teacher


router = APIRouter(
    prefix="/courses",
    tags=["Cursos"]
)


# Verificar que el curso exista y que el usuario tenga permiso
def obtener_curso_autorizado(id_course: int, usuario: User, db: Session):

    curso = db.query(Course).filter(
        Course.id_course == id_course
    ).first()

    if curso is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El curso no existe"
        )

    if usuario.role != "admin":
        asignacion = db.query(CourseTeacher).filter(
            CourseTeacher.id_course == id_course,
            CourseTeacher.id_teacher == usuario.id_user
        ).first()

        if asignacion is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permiso para gestionar este curso"
            )

    return curso


# Obtener cursos publicados
@router.get("/", response_model=list[CourseResponse])
def obtener_cursos(db: Session = Depends(get_db)):

    cursos = db.query(Course).filter(
        Course.status == "published"
    ).all()

    return cursos


# Obtener cursos del profesor autenticado
@router.get("/teacher/me", response_model=list[CourseResponse])
def obtener_mis_cursos(
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    consulta = (
        db.query(Course)
        .join(
            CourseTeacher,
            Course.id_course == CourseTeacher.id_course
        )
    )

    if usuario.role != "admin":
        consulta = consulta.filter(
            CourseTeacher.id_teacher == usuario.id_user
        )

    return consulta.all()


# Crear un nuevo curso
@router.post(
    "/",
    response_model=CourseResponse,
    status_code=status.HTTP_201_CREATED
)
def crear_curso(
    datos: CourseCreate,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    try:
        nuevo_curso = Course(
            title=datos.title,
            description=datos.description,
            status="draft"
        )

        db.add(nuevo_curso)
        db.flush()

        asignacion = CourseTeacher(
            id_course=nuevo_curso.id_course,
            id_teacher=usuario.id_user
        )

        db.add(asignacion)

        db.commit()
        db.refresh(nuevo_curso)

        return nuevo_curso

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo crear el curso"
        )


# Actualizar los datos de un curso
@router.put("/{id_course}", response_model=CourseResponse)
def actualizar_curso(
    id_course: int,
    datos: CourseUpdate,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    curso = obtener_curso_autorizado(id_course, usuario, db)

    try:
        curso.title = datos.title
        curso.description = datos.description

        db.commit()
        db.refresh(curso)

        return curso

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo actualizar el curso"
        )


# Archivar un curso
@router.post("/{id_course}/archive", response_model=CourseResponse)
def archivar_curso(
    id_course: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    curso = obtener_curso_autorizado(id_course, usuario, db)

    if curso.status == "archived":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El curso ya está archivado"
        )

    try:
        curso.status = "archived"

        db.commit()
        db.refresh(curso)

        return curso

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo archivar el curso"
        )


# Restaurar un curso archivado
@router.post("/{id_course}/restore", response_model=CourseResponse)
def restaurar_curso(
    id_course: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    curso = obtener_curso_autorizado(id_course, usuario, db)

    if curso.status != "archived":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El curso no está archivado"
        )

    try:
        curso.status = "draft"

        db.commit()
        db.refresh(curso)

        return curso

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo restaurar el curso"
        )


# Publicar un curso
@router.post("/{id_course}/publish", response_model=CourseResponse)
def publicar_curso(
    id_course: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    curso = obtener_curso_autorizado(id_course, usuario, db)

    if curso.status == "published":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El curso ya está publicado"
        )

    if curso.status == "archived":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede publicar un curso archivado. Primero debes restaurarlo."
        )

    try:
        curso.status = "published"

        db.commit()
        db.refresh(curso)

        return curso

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo publicar el curso"
        )


# Eliminar definitivamente un curso
@router.delete("/{id_course}")
def eliminar_curso(
    id_course: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    curso = obtener_curso_autorizado(id_course, usuario, db)

    try:
        # Obtener las unidades del curso
        unit_ids = [
            row[0] for row in db.query(Unit.id_unit)
            .filter(Unit.id_course == id_course).all()
        ]

        # Obtener las lecciones de esas unidades
        lesson_ids = []

        if unit_ids:
            lesson_ids = [
                row[0] for row in db.query(Lesson.id_lesson)
                .filter(Lesson.id_unit.in_(unit_ids)).all()
            ]

        # Obtener los ejercicios de esas lecciones
        exercise_ids = []

        if lesson_ids:
            exercise_ids = [
                row[0] for row in db.query(Exercise.id_exercise)
                .filter(Exercise.id_lesson.in_(lesson_ids)).all()
            ]

        # Obtener las evaluaciones del curso
        assessment_ids = [
            row[0] for row in db.query(Assessment.id_assessment)
            .filter(Assessment.id_course == id_course).all()
        ]

        # Obtener los intentos de esas evaluaciones
        assessment_attempt_ids = []

        if assessment_ids:
            assessment_attempt_ids = [
                row[0] for row in db.query(
                    AssessmentAttempt.id_assessment_attempt
                )
                .filter(
                    AssessmentAttempt.id_assessment.in_(assessment_ids)
                ).all()
            ]

        # Eliminar respuestas de evaluaciones
        if assessment_attempt_ids:
            db.query(AssessmentAnswer).filter(
                AssessmentAnswer.id_assessment_attempt.in_(
                    assessment_attempt_ids
                )
            ).delete(synchronize_session=False)

        if exercise_ids:
            db.query(AssessmentAnswer).filter(
                AssessmentAnswer.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

        # Eliminar intentos de evaluaciones
        if assessment_attempt_ids:
            db.query(AssessmentAttempt).filter(
                AssessmentAttempt.id_assessment_attempt.in_(
                    assessment_attempt_ids
                )
            ).delete(synchronize_session=False)

        # Eliminar intentos de ejercicios
        if exercise_ids:
            db.query(ExerciseAttempt).filter(
                ExerciseAttempt.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

        # Eliminar asociaciones entre evaluaciones y ejercicios
        if assessment_ids:
            db.query(AssessmentExercise).filter(
                AssessmentExercise.id_assessment.in_(assessment_ids)
            ).delete(synchronize_session=False)

        if exercise_ids:
            db.query(AssessmentExercise).filter(
                AssessmentExercise.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

        # Eliminar opciones de los ejercicios
        if exercise_ids:
            db.query(ExerciseOption).filter(
                ExerciseOption.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

        # Eliminar ejercicios
        if exercise_ids:
            db.query(Exercise).filter(
                Exercise.id_exercise.in_(exercise_ids)
            ).delete(synchronize_session=False)

        # Eliminar recursos y progreso de las lecciones
        if lesson_ids:
            db.query(Resource).filter(
                Resource.id_lesson.in_(lesson_ids)
            ).delete(synchronize_session=False)

            db.query(LessonProgress).filter(
                LessonProgress.id_lesson.in_(lesson_ids)
            ).delete(synchronize_session=False)

        # Eliminar lecciones
        if lesson_ids:
            db.query(Lesson).filter(
                Lesson.id_lesson.in_(lesson_ids)
            ).delete(synchronize_session=False)

        # Eliminar unidades
        if unit_ids:
            db.query(Unit).filter(
                Unit.id_unit.in_(unit_ids)
            ).delete(synchronize_session=False)

        # Eliminar inscripciones de estudiantes
        db.query(Enrollment).filter(
            Enrollment.id_course == id_course
        ).delete(synchronize_session=False)

        # Eliminar evaluaciones
        if assessment_ids:
            db.query(Assessment).filter(
                Assessment.id_assessment.in_(assessment_ids)
            ).delete(synchronize_session=False)

        # Eliminar asignaciones de profesores
        db.query(CourseTeacher).filter(
            CourseTeacher.id_course == id_course
        ).delete(synchronize_session=False)

        # Eliminar el curso
        db.delete(curso)

        db.commit()

        return {
            "mensaje": "El curso y su contenido se eliminaron definitivamente"
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo eliminar el curso. No se realizaron cambios."
        )
