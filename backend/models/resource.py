from sqlalchemy import Column, Integer, String, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship

from database import Base


class Resource(Base):
    __tablename__ = "resources"

    id_resource = Column(Integer, primary_key=True, autoincrement=True)

    id_lesson = Column(
        Integer,
        ForeignKey("lessons.id_lesson"),
        nullable=False
    )

    title = Column(String(150), nullable=False)

    resource_type = Column(
        Enum(
            "youtube_video",
            "document",
            "image",
            "external_link",
            name="resource_type"
        ),
        nullable=False
    )

    url = Column(Text, nullable=False)

    # Relaciones
    lesson = relationship("Lesson", back_populates="resources")