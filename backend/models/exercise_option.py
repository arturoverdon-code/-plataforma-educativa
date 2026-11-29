from sqlalchemy import Column, Integer, Text, Boolean, ForeignKey, text
from sqlalchemy.orm import relationship

from database import Base


class ExerciseOption(Base):
    __tablename__ = "exercise_options"

    id_option = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    id_exercise = Column(
        Integer,
        ForeignKey("exercises.id_exercise"),
        nullable=False
    )

    option_text = Column(Text, nullable=False)

    is_correct = Column(
        Boolean,
        nullable=False,
        server_default=text("0")
    )

    # Relación con el ejercicio
    exercise = relationship(
        "Exercise",
        back_populates="options"
    )

    # Relación con los intentos de ejercicios
    attempts = relationship(
        "ExerciseAttempt",
        back_populates="option",
        foreign_keys="[ExerciseAttempt.selected_option, ExerciseAttempt.id_exercise]",
        viewonly=True
    )

    # Relación con las respuestas de evaluaciones
    assessment_answers = relationship(
        "AssessmentAnswer",
        back_populates="option",
        foreign_keys="[AssessmentAnswer.selected_option, AssessmentAnswer.id_exercise]",
        viewonly=True
    )