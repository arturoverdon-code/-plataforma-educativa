
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


ResourceType = Literal[
    "book",
    "document",
    "article",
    "video",
    "external_link",
    "image"
]


class LibraryResourceCreate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None
    resource_type: ResourceType
    url: str = Field(min_length=1)
    category: str | None = Field(default=None, max_length=100)

    @field_validator("title", "url")
    @classmethod
    def validar_campos_obligatorios(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Este campo no puede estar vacío")

        return value

    @field_validator("description", "category")
    @classmethod
    def limpiar_campos_opcionales(cls, value):
        if value is not None:
            value = value.strip()

            return value or None

        return value


class LibraryResourceUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None
    resource_type: ResourceType
    url: str = Field(min_length=1)
    category: str | None = Field(default=None, max_length=100)

    @field_validator("title", "url")
    @classmethod
    def validar_campos_obligatorios(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Este campo no puede estar vacío")

        return value

    @field_validator("description", "category")
    @classmethod
    def limpiar_campos_opcionales(cls, value):
        if value is not None:
            value = value.strip()

            return value or None

        return value


class LibraryResourceResponse(BaseModel):
    id_library_resource: int
    id_user: int
    title: str
    description: str | None
    resource_type: str
    url: str
    category: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
