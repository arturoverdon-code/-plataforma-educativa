from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    ForeignKeyConstraint,
    TIMESTAMP,
    DECIMAL,
    text
)
from sqlalchemy.dialects.mysql import LONGTEXT
from sqlalchemy.orm import relationship

from database import Base


class ExerciseAttempt(Base):
    __tablename__ = "exercise_attempts"

    __table_args__ = (
        ForeignKeyConstraint(
            ["selected_option", "id_exercise"],
            [
                "exercise_options.id_option",
                "exercise_options.id_exercise"
            ],
            name="exercise_attempts_ibfk_3"
        ),
    )

    id_attempt = Column(Integer, primary_key=True, autoincrement=True)

    id_exercise = Column(
        Integer,
        ForeignKey("exercises.id_exercise"),
        nullable=False
    )

    id_user = Column(
        Integer,
        ForeignKey("users.id_user"),
        nullable=False
    )

    answer_text = Column(LONGTEXT)
    submitted_code = Column(LONGTEXT)
    selected_option = Column(Integer)

    score = Column(DECIMAL(6, 2))

    submitted_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relaciones
    exercise = relationship(
        "Exercise",
        back_populates="attempts"
    )

    user = relationship(
        "User",
        back_populates="exercise_attempts"
    )

    option = relationship(
        "ExerciseOption",
        back_populates="attempts",
        foreign_keys="[ExerciseAttempt.selected_option, ExerciseAttempt.id_exercise]",
        viewonly=True
    )