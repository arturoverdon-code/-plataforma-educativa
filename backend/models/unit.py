from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    UniqueConstraint
)
from sqlalchemy.orm import relationship

from database import Base


class Unit(Base):
    __tablename__ = "units"

    __table_args__ = (
        UniqueConstraint("id_course", "position"),
    )

    id_unit = Column(Integer, primary_key=True, autoincrement=True)

    id_course = Column(
        Integer,
        ForeignKey("courses.id_course", ondelete="CASCADE"),
        nullable=False
    )

    title = Column(String(150), nullable=False)
    description = Column(Text)
    position = Column(Integer, nullable=False)

    # Relaciones
    course = relationship("Course", back_populates="units")
    lessons = relationship("Lesson", back_populates="unit")