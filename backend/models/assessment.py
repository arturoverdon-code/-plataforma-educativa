from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    Enum,
    DECIMAL,
    DateTime
)
from sqlalchemy.orm import relationship

from database import Base


class Assessment(Base):
    __tablename__ = "assessments"

    id_assessment = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    id_course = Column(
        Integer,
        ForeignKey("courses.id_course"),
        nullable=False
    )

    title = Column(String(150), nullable=False)

    assessment_type = Column(
        Enum("partial", "final", name="assessment_type"),
        nullable=False
    )

    weight = Column(DECIMAL(5, 2), nullable=False)
    available_from = Column(DateTime)
    available_until = Column(DateTime)

    # Relaciones
    course = relationship(
        "Course",
        back_populates="assessments"
    )

    assessment_exercises = relationship(
        "AssessmentExercise",
        back_populates="assessment"
    )

    attempts = relationship(
        "AssessmentAttempt",
        back_populates="assessment"
    )