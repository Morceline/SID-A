from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.models.usuario import Usuario
from app.services.token import ALGORITHM, SECRET_KEY

security = HTTPBearer()


def normalize_role(role: str | None) -> str:
    aliases = {
        "administrador": "admin",
        "admin": "admin",
        "barqueiro": "barqueiro",
        "cliente": "cliente",
        "varejista": "varejista",
        "usuariobase": "usuarioBase",
        "usuario-base": "usuarioBase",
        "base": "usuarioBase",
    }
    key = (role or "").strip().lower()
    return aliases.get(key, key)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_usuario_logado(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload.get("sub"))
    except (JWTError, TypeError, ValueError):
        raise HTTPException(status_code=401, detail="Token inválido")

    user = db.query(Usuario).filter(Usuario.id == user_id).first()

    if not user:
        raise HTTPException(status_code=401, detail="Usuário não encontrado")

    return user


def require_roles(*roles: str):
    allowed = {normalize_role(role) for role in roles}

    def dependency(usuario: Usuario = Depends(get_usuario_logado)):
        if normalize_role(usuario.role) not in allowed:
            raise HTTPException(status_code=403, detail="Permissão insuficiente")
        return usuario

    return dependency


def is_admin(usuario: Usuario) -> bool:
    return normalize_role(usuario.role) == "admin"
