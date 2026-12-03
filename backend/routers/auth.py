
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.user import User
from schemas.auth import LoginRequest, TokenResponse, CurrentUserResponse
from services.security import verify_password, create_access_token
from services.auth_dependencies import get_current_user


router = APIRouter(
    prefix="/auth",
    tags=["Autenticación"]
)


# Iniciar sesión
@router.post("/login", response_model=TokenResponse)
def iniciar_sesion(
    datos: LoginRequest,
    db: Session = Depends(get_db)
):
    usuario = db.query(User).filter(
        User.email == datos.email
    ).first()

    if usuario is None or not verify_password(
        datos.password,
        usuario.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo o contraseña incorrectos"
        )

    token = create_access_token(
        user_id=usuario.id_user,
        role=usuario.role
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }


# Obtener los datos del usuario autenticado
@router.get("/me", response_model=CurrentUserResponse)
def obtener_usuario_actual(
    usuario: User = Depends(get_current_user)
):
    return {
        "id_user": usuario.id_user,
        "name": usuario.name,
        "email": usuario.email,
        "role": usuario.role
    }
