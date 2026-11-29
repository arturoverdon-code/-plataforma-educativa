from sqlalchemy import Column, Integer, TIMESTAMP, ForeignKey, text
from sqlalchemy.orm import relationship

from database import Base


class CourseTeacher(Base):
    __tablename__ = "course_teachers"

    id_course = Column(
        Integer,
        ForeignKey("courses.id_course", ondelete="CASCADE"),
        primary_key=True
    )

    id_teacher = Column(
        Integer,
        ForeignKey("users.id_user", ondelete="CASCADE"),
        primary_key=True
    )

    assigned_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relaciones
    course = relationship("Course", back_populates="course_teachers")
    teacher = relationship("User", back_populates="course_teachers")