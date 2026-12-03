
from database import Base

# Importar los modelos para registrarlos en SQLAlchemy
import models

print("Modelos registrados correctamente:")
print()

for nombre_tabla in Base.metadata.tables:
    print(f"- {nombre_tabla}")

print()

if "library_resources" in Base.metadata.tables:
    print("LibraryResource está registrado correctamente.")
else:
    print("ERROR: LibraryResource no está registrado.")
