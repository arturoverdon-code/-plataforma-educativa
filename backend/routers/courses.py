
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.course import Course
from schemas.course import CourseResponse


router = APIRouter(
    prefix="/courses",
    tags=["Cursos"]
)


@router.get("/", response_model=list[CourseResponse])
def obtener_cursos(db: Session = Depends(get_db)):
    cursos = db.query(Course).all()
    return cursos
