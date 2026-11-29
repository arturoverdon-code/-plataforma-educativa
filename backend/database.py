

import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import declarative_base, sessionmaker

# ==================================================
# CARGAR VARIABLES DE ENTORNO
# ==================================================

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")

# ==================================================
# OBTENER CREDENCIALES DE MYSQL
# ==================================================

DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_NAME = os.getenv("DB_NAME")

if not DB_USER or not DB_PASSWORD or not DB_NAME:
    raise RuntimeError(
        "Faltan credenciales de conexión en el archivo .env"
    )

# ==================================================
# CONSTRUIR URL DE CONEXIÓN
# ==================================================

DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username=DB_USER,
    password=DB_PASSWORD,
    host=DB_HOST,
    port=DB_PORT,
    database=DB_NAME
)

# ==================================================
# MOTOR DE CONEXIÓN
# ==================================================

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# ==================================================
# BASE PARA LOS MODELOS
# ==================================================

Base = declarative_base()

# ==================================================
# FÁBRICA DE SESIONES
# ==================================================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# ==================================================
# DEPENDENCIA PARA OBTENER SESIONES
# ==================================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
