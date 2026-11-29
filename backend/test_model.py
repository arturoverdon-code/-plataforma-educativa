from database import Base

# ==================================================
# IMPORTAR LOS 15 MODELOS
# ==================================================

from models.user import User
from models.course import Course
from models.course_teacher import CourseTeacher
from models.enrollment import Enrollment
from models.unit import Unit
from models.lesson import Lesson
from models.resource import Resource
from models.exercise import Exercise
from models.exercise_option import ExerciseOption
from models.exercise_attempt import ExerciseAttempt
from models.assessment import Assessment
from models.assessment_exercise import AssessmentExercise
from models.assessment_attempt import AssessmentAttempt
from models.assessment_answer import AssessmentAnswer
from models.lesson_progress import LessonProgress


# ==================================================
# LISTA DE MODELOS
# ==================================================

modelos = [
    User,
    Course,
    CourseTeacher,
    Enrollment,
    Unit,
    Lesson,
    Resource,
    Exercise,
    ExerciseOption,
    ExerciseAttempt,
    Assessment,
    AssessmentExercise,
    AssessmentAttempt,
    AssessmentAnswer,
    LessonProgress
]


# ==================================================
# VERIFICAR CARGA DE MODELOS
# ==================================================

print("=" * 50)
print("VERIFICACIÓN DE MODELOS SQLALCHEMY")
print("=" * 50)

print("\nModelos cargados correctamente.")


# ==================================================
# VERIFICAR TABLAS REGISTRADAS
# ==================================================

print("\nTablas registradas:")

for tabla in Base.metadata.tables:
    print("-", tabla)


# ==================================================
# VERIFICAR COLUMNAS DE CADA MODELO
# ==================================================

for modelo in modelos:

    print(f"\nColumnas de {modelo.__tablename__}:")

    for columna in modelo.__table__.columns:
        print(columna.name, columna.type)


# ==================================================
# RESUMEN
# ==================================================

print("\n" + "=" * 50)
print(f"TOTAL DE MODELOS CARGADOS: {len(modelos)}")
print(f"TOTAL DE TABLAS REGISTRADAS: {len(Base.metadata.tables)}")
print("=" * 50)