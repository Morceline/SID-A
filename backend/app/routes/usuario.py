from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.connection import SessionLocal
from app.models.usuario import Usuario
from app.services.deps import get_usuario_logado
from pydantic import BaseModel

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class UsuarioUpdate(BaseModel):
    nome: str
    cpf: str = None
    telefone: str = None
    sexo: str = None


@router.get("/me")
def buscar_meu_perfil(
    usuario_logado: Usuario = Depends(get_usuario_logado)
):
    return usuario_logado


@router.put("/me")
def atualizar_meu_perfil(
    dados: UsuarioUpdate,
    usuario_logado: Usuario = Depends(get_usuario_logado),
    db: Session = Depends(get_db)
):
    usuario_logado.nome = dados.nome
    usuario_logado.cpf = dados.cpf
    usuario_logado.telefone = dados.telefone
    usuario_logado.sexo = dados.sexo

    db.commit()

    return {"status": "sucesso"}