from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    Enum,
    TIMESTAMP,
    text
)
from sqlalchemy.dialects.mysql import LONGTEXT, JSON
from sqlalchemy.orm import relationship

from database import Base


class Lesson(Base):
    __tablename__ = "lessons"

    id_lesson = Column(Integer, primary_key=True, autoincrement=True)

    id_unit = Column(
        Integer,
        ForeignKey("units.id_unit"),
        nullable=False
    )

    title = Column(String(150), nullable=False)
    content = Column(LONGTEXT)
    content_json = Column(JSON)
    position = Column(Integer, nullable=False)

    status = Column(
        Enum("draft", "published", name="lesson_status"),
        nullable=False,
        server_default=text("'draft'")
    )

    updated_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP"),
        server_onupdate=text("CURRENT_TIMESTAMP")
    )

    # Relaciones
    unit = relationship("Unit", back_populates="lessons")
    resources = relationship("Resource", back_populates="lesson")
    exercises = relationship("Exercise", back_populates="lesson")
    lesson_progress = relationship("LessonProgress", back_populates="lesson")