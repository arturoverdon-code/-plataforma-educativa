from sqlalchemy import (
    Column,
    Integer,
    TIMESTAMP,
    Enum,
    ForeignKey,
    UniqueConstraint,
    text
)
from sqlalchemy.orm import relationship

from database import Base


class Enrollment(Base):
    __tablename__ = "enrollments"

    __table_args__ = (
        UniqueConstraint("id_user", "id_course"),
    )

    id_enrollment = Column(Integer, primary_key=True, autoincrement=True)

    id_user = Column(
        Integer,
        ForeignKey("users.id_user"),
        nullable=False
    )

    id_course = Column(
        Integer,
        ForeignKey("courses.id_course"),
        nullable=False
    )

    enrolled_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    status = Column(
        Enum("active", "completed", "cancelled", name="enrollment_status"),
        nullable=False,
        server_default=text("'active'")
    )

    # Relaciones
    user = relationship("User", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")