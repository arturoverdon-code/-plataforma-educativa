from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    Enum,
    DECIMAL,
    text
)
from sqlalchemy.orm import relationship

from database import Base


class Exercise(Base):
    __tablename__ = "exercises"

    id_exercise = Column(Integer, primary_key=True, autoincrement=True)

    id_lesson = Column(
        Integer,
        ForeignKey("lessons.id_lesson"),
        nullable=False
    )

    title = Column(String(150), nullable=False)
    instructions = Column(Text, nullable=False)

    exercise_type = Column(
        Enum(
            "multiple_choice",
            "open_answer",
            "pseudocode",
            "flowchart",
            "programming",
            name="exercise_type"
        ),
        nullable=False
    )

    difficulty = Column(
        Enum("easy", "medium", "hard", name="exercise_difficulty"),
        nullable=False,
        server_default=text("'easy'")
    )

    points = Column(
        DECIMAL(6, 2),
        nullable=False,
        server_default=text("1.00")
    )

    # Relaciones
    lesson = relationship("Lesson", back_populates="exercises")
    options = relationship("ExerciseOption", back_populates="exercise")
    attempts = relationship("ExerciseAttempt", back_populates="exercise")
    assessment_exercises = relationship(
        "AssessmentExercise",
        back_populates="exercise"
    )
    assessment_answers = relationship(
        "AssessmentAnswer",
        back_populates="exercise"
    )