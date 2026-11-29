
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from database import engine

try:
    with engine.connect() as connection:
        resultado = connection.execute(
            text("SELECT DATABASE()")
        )

        nombre_bd = resultado.scalar()

        print("Conexión exitosa con MySQL")
        print(f"Base de datos: {nombre_bd}")

except SQLAlchemyError as error:
    print("No se pudo conectar con MySQL")
    print(f"Error: {error}")
