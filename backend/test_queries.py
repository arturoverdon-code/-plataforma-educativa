from sqlalchemy.orm import joinedload
import models
from database import SessionLocal

# Importar modelos
from models.course import Course
from models.unit import Unit
from models.lesson import Lesson
from models.user import User


def consultar_cursos(db):
    print("\n========== CURSOS ==========")

    cursos = db.query(Course).all()

    for curso in cursos:
        print(f"ID: {curso.id_course}")
        print(f"Título: {curso.title}")
        print(f"Descripción: {curso.description}")
        print(f"Estado: {curso.status}")
        print("----------------------------")


def consultar_unidades(db):
    print("\n========== UNIDADES ==========")

    unidades = db.query(Unit).all()

    for unidad in unidades:
        print(f"ID: {unidad.id_unit}")
        print(f"Curso: {unidad.course.title}")
        print(f"Unidad: {unidad.title}")
        print(f"Posición: {unidad.position}")
        print("----------------------------")


def consultar_lecciones(db):
    print("\n========== LECCIONES ==========")

    lecciones = (
        db.query(Lesson)
        .options(joinedload(Lesson.unit))
        .all()
    )

    for leccion in lecciones:
        print(f"ID: {leccion.id_lesson}")
        print(f"Unidad: {leccion.unit.title}")
        print(f"Lección: {leccion.title}")
        print(f"Posición: {leccion.position}")
        print("----------------------------")


def consultar_usuarios(db):
    print("\n========== USUARIOS ==========")

    usuarios = db.query(User).all()

    for usuario in usuarios:
        print(f"ID: {usuario.id_user}")
        print(f"Nombre: {usuario.name}")
        print(f"Correo: {usuario.email}")
        print(f"Rol: {usuario.role}")
        print("----------------------------")


def main():
    db = SessionLocal()

    try:
        consultar_cursos(db)
        consultar_unidades(db)
        consultar_lecciones(db)
        consultar_usuarios(db)

        print("\nCONSULTAS FINALIZADAS CORRECTAMENTE")

    except Exception as error:
        print("\nERROR AL REALIZAR LAS CONSULTAS:")
        print(error)

    finally:
        db.close()


if __name__ == "__main__":
    main()