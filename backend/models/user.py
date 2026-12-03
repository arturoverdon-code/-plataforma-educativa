
from sqlalchemy import Column, Integer, String, Enum, TIMESTAMP, text
from sqlalchemy.orm import relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id_user = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False, unique=True)
    password_hash = Column(String(255), nullable=False)

    role = Column(
        Enum("student", "teacher", "admin", name="user_role"),
        nullable=False,
        server_default=text("'student'")
    )

    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relaciones
    enrollments = relationship("Enrollment", back_populates="user")
    course_teachers = relationship("CourseTeacher", back_populates="teacher")
    exercise_attempts = relationship("ExerciseAttempt", back_populates="user")
    assessment_attempts = relationship("AssessmentAttempt", back_populates="user")
    lesson_progress = relationship("LessonProgress", back_populates="user")

    library_resources = relationship(
        "LibraryResource",
        back_populates="user"
    )
