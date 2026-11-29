from sqlalchemy import Column, Integer, String, Text, Enum, TIMESTAMP, text
from sqlalchemy.orm import relationship

from database import Base


class Course(Base):
    __tablename__ = "courses"

    id_course = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(150), nullable=False)
    description = Column(Text)

    status = Column(
        Enum("draft", "published", "archived", name="course_status"),
        nullable=False,
        server_default=text("'draft'")
    )

    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relaciones
    course_teachers = relationship(
        "CourseTeacher",
        back_populates="course",
        passive_deletes=True
    )

    enrollments = relationship("Enrollment", back_populates="course")
    units = relationship("Unit", back_populates="course", passive_deletes=True)
    assessments = relationship("Assessment", back_populates="course")