
from sqlalchemy import Column, Integer, String, Text, ForeignKey, Enum, TIMESTAMP, text
from sqlalchemy.orm import relationship

from database import Base


class LibraryResource(Base):
    __tablename__ = "library_resources"

    id_library_resource = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    id_user = Column(
        Integer,
        ForeignKey("users.id_user"),
        nullable=False
    )

    title = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    resource_type = Column(
        Enum(
            "book",
            "document",
            "article",
            "video",
            "external_link",
            "image",
            name="library_resource_type"
        ),
        nullable=False
    )

    url = Column(Text, nullable=False)

    category = Column(String(100), nullable=True)

    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    # Relaciones
    user = relationship(
        "User",
        back_populates="library_resources"
    )
