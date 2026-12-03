
from pydantic import BaseModel, ConfigDict, Field, field_validator
from datetime import datetime


class CourseCreate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None

    @field_validator("title")
    @classmethod
    def validar_titulo(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("El título del curso no puede estar vacío")

        return value


class CourseUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None

    @field_validator("title")
    @classmethod
    def validar_titulo(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("El título del curso no puede estar vacío")

        return value


class CourseResponse(BaseModel):
    id_course: int
    title: str
    description: str | None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
