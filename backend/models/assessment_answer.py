from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    ForeignKeyConstraint,
    DECIMAL
)
from sqlalchemy.dialects.mysql import LONGTEXT
from sqlalchemy.orm import relationship

from database import Base


class AssessmentAnswer(Base):
    __tablename__ = "assessment_answers"

    __table_args__ = (
        ForeignKeyConstraint(
            ["selected_option", "id_exercise"],
            [
                "exercise_options.id_option",
                "exercise_options.id_exercise"
            ],
            name="assessment_answers_ibfk_3"
        ),
    )

    id_answer = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    id_assessment_attempt = Column(
        Integer,
        ForeignKey("assessment_attempts.id_assessment_attempt"),
        nullable=False
    )

    id_exercise = Column(
        Integer,
        ForeignKey("exercises.id_exercise"),
        nullable=False
    )

    answer_text = Column(LONGTEXT)
    submitted_code = Column(LONGTEXT)
    selected_option = Column(Integer)
    score = Column(DECIMAL(6, 2))

    # Relaciones
    assessment_attempt = relationship(
        "AssessmentAttempt",
        back_populates="answers"
    )

    exercise = relationship(
        "Exercise",
        back_populates="assessment_answers"
    )

    option = relationship(
        "ExerciseOption",
        back_populates="assessment_answers",
        foreign_keys="[AssessmentAnswer.selected_option, AssessmentAnswer.id_exercise]",
        viewonly=True
    )