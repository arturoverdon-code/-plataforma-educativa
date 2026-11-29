from sqlalchemy import (
    Column,
    Integer,
    Boolean,
    ForeignKey,
    DateTime,
    text
)
from sqlalchemy.orm import relationship

from database import Base


class LessonProgress(Base):
    __tablename__ = "lesson_progress"

    id_progress = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    id_user = Column(
        Integer,
        ForeignKey("users.id_user"),
        nullable=False
    )

    id_lesson = Column(
        Integer,
        ForeignKey("lessons.id_lesson"),
        nullable=False
    )

    completed = Column(
        Boolean,
        nullable=False,
        server_default=text("0")
    )

    completed_at = Column(DateTime)

    # Relaciones
    user = relationship(
        "User",
        back_populates="lesson_progress"
    )

    lesson = relationship(
        "Lesson",
        back_populates="lesson_progress"
    )