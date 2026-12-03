
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db

from models.library_resource import LibraryResource
from models.user import User

from schemas.library_resource import (
    LibraryResourceCreate,
    LibraryResourceUpdate,
    LibraryResourceResponse
)

from services.auth_dependencies import get_current_teacher


router = APIRouter(
    prefix="/library-resources",
    tags=["Biblioteca"]
)


# Obtener los recursos del profesor autenticado
@router.get("/", response_model=list[LibraryResourceResponse])
def obtener_mis_recursos(
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    consulta = db.query(LibraryResource)

    if usuario.role != "admin":
        consulta = consulta.filter(
            LibraryResource.id_user == usuario.id_user
        )

    return consulta.order_by(
        LibraryResource.created_at.desc()
    ).all()


# Registrar un nuevo recurso
@router.post(
    "/",
    response_model=LibraryResourceResponse,
    status_code=status.HTTP_201_CREATED
)
def crear_recurso(
    datos: LibraryResourceCreate,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    try:
        nuevo_recurso = LibraryResource(
            id_user=usuario.id_user,
            title=datos.title,
            description=datos.description,
            resource_type=datos.resource_type,
            url=datos.url,
            category=datos.category
        )

        db.add(nuevo_recurso)
        db.commit()
        db.refresh(nuevo_recurso)

        return nuevo_recurso

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo registrar el recurso"
        )


# Eliminar un recurso de la biblioteca
@router.delete("/{id_library_resource}")
def eliminar_recurso(
    id_library_resource: int,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    recurso = db.query(LibraryResource).filter(
        LibraryResource.id_library_resource == id_library_resource
    ).first()

    if recurso is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El recurso no existe"
        )

    if (
        usuario.role != "admin"
        and recurso.id_user != usuario.id_user
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El recurso no existe"
        )

    try:
        db.delete(recurso)
        db.commit()

        return {
            "mensaje": "Recurso eliminado correctamente"
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo eliminar el recurso"
        )


# Actualizar un recurso de la biblioteca
@router.put(
    "/{id_library_resource}",
    response_model=LibraryResourceResponse
)
def actualizar_recurso(
    id_library_resource: int,
    datos: LibraryResourceUpdate,
    usuario: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):

    recurso = db.query(LibraryResource).filter(
        LibraryResource.id_library_resource == id_library_resource
    ).first()

    if recurso is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El recurso no existe"
        )

    if (
        usuario.role != "admin"
        and recurso.id_user != usuario.id_user
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El recurso no existe"
        )

    try:
        recurso.title = datos.title
        recurso.description = datos.description
        recurso.resource_type = datos.resource_type
        recurso.url = datos.url
        recurso.category = datos.category

        db.commit()
        db.refresh(recurso)

        return recurso

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo actualizar el recurso"
        )
