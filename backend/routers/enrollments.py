
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db

from models.enrollment import Enrollment
from models.course import Course
from models.user import User

from schemas.course import CourseResponse
from services.auth_dependencies import get_current_student


router = APIRouter(
    prefix="/enrollments",
    tags=["Inscripciones"]
)


# Consultar los cursos activos del estudiante
@router.get("/me", response_model=list[CourseResponse])
def obtener_mis_cursos(
    usuario: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):

    cursos = (
        db.query(Course)
        .join(
            Enrollment,
            Course.id_course == Enrollment.id_course
        )
        .filter(
            Enrollment.id_user == usuario.id_user,
            Enrollment.status == "active",
            Course.status == "published"
        )
        .order_by(Enrollment.enrolled_at.desc())
        .all()
    )

    return cursos


# Inscribirse en un curso publicado
@router.post(
    "/{id_course}",
    status_code=status.HTTP_201_CREATED
)
def inscribirse_en_curso(
    id_course: int,
    usuario: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):

    curso = db.query(Course).filter(
        Course.id_course == id_course,
        Course.status == "published"
    ).first()

    if curso is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El curso no existe o no está publicado"
        )

    inscripcion = db.query(Enrollment).filter(
        Enrollment.id_user == usuario.id_user,
        Enrollment.id_course == id_course
    ).first()

    if inscripcion is not None:
        if inscripcion.status == "active":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ya estás inscrito en este curso"
            )

        if inscripcion.status == "completed":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ya completaste este curso"
            )

        inscripcion.status = "active"

    else:
        inscripcion = Enrollment(
            id_user=usuario.id_user,
            id_course=id_course,
            status="active"
        )

        db.add(inscripcion)

    try:
        db.commit()
        db.refresh(inscripcion)

        return {
            "mensaje": "Te has inscrito correctamente",
            "id_enrollment": inscripcion.id_enrollment,
            "id_course": inscripcion.id_course,
            "status": inscripcion.status
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo completar la inscripción"
        )
