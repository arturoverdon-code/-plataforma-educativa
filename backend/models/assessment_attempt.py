from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    TIMESTAMP,
    DateTime,
    DECIMAL,
    Enum,
    text
)
from sqlalchemy.orm import relationship

from database import Base


class AssessmentAttempt(Base):
    __tablename__ = "assessment_attempts"

    id_assessment_attempt = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    id_assessment = Column(
        Integer,
        ForeignKey("assessments.id_assessment"),
        nullable=False
    )

    id_user = Column(
        Integer,
        ForeignKey("users.id_user"),
        nullable=False
    )

    started_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    submitted_at = Column(DateTime)
    score = Column(DECIMAL(6, 2))

    status = Column(
        Enum(
            "in_progress",
            "submitted",
            "graded",
            name="assessment_attempt_status"
        ),
        nullable=False,
        server_default=text("'in_progress'")
    )

    # Relaciones
    assessment = relationship(
        "Assessment",
        back_populates="attempts"
    )

    user = relationship(
        "User",
        back_populates="assessment_attempts"
    )

    answers = relationship(
        "AssessmentAnswer",
        back_populates="assessment_attempt"
    )