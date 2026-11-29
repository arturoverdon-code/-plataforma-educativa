from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    DECIMAL
)
from sqlalchemy.orm import relationship

from database import Base


class AssessmentExercise(Base):
    __tablename__ = "assessment_exercises"

    id_assessment = Column(
        Integer,
        ForeignKey("assessments.id_assessment"),
        primary_key=True
    )

    id_exercise = Column(
        Integer,
        ForeignKey("exercises.id_exercise"),
        primary_key=True
    )

    position = Column(Integer, nullable=False)
    points = Column(DECIMAL(6, 2), nullable=False)

    # Relaciones
    assessment = relationship(
        "Assessment",
        back_populates="assessment_exercises"
    )

    exercise = relationship(
        "Exercise",
        back_populates="assessment_exercises"
    )