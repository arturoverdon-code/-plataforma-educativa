
from pydantic import BaseModel, ConfigDict
from datetime import datetime


class CourseResponse(BaseModel):
    id_course: int
    title: str
    description: str | None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

