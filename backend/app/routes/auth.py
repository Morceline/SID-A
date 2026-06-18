import secrets
import os
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from app.database.connection import SessionLocal
from app.models.usuario import Usuario
from app.schemas.usuario import UsuarioCreate, UsuarioLogin
from app.services.auth_service import registrar_usuario, autenticar_usuario
from app.services.security import hash_senha
from app.services.token import criar_token
from app.services.email_service import send_email


router = APIRouter()

# Armazenamento de magic links em memória
_magic_links = {}


class MagicLinkPayload(BaseModel):
    email: EmailStr

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/register")
def register(dados: UsuarioCreate, db: Session = Depends(get_db)):
    user = registrar_usuario(db, dados)

    if not user:
        raise HTTPException(status_code=400, detail="Email já cadastrado")

    return {"msg": "Usuário criado com sucesso"}


@router.options("/register")
def register_options():
    # Preflight CORS (OPTIONS)
    return {}


@router.options("/login")
def login_options():
    # Preflight CORS (OPTIONS)
    return {}


@router.post("/login")
def login(dados: UsuarioLogin, db: Session = Depends(get_db)):
    resultado = autenticar_usuario(db, dados)


    if not resultado:
        raise HTTPException(status_code=401, detail="Credenciais inválidas")


    # O service 'autenticar_usuario' deve retornar o objeto do usuário encontrado
    user = resultado["user"]

    return {
        "token": resultado["token"],
        "nome": user.nome,
        "role": user.role # Enviando explicitamente para o frontend guardar
    }


# --- RECUPERAÇÃO DE SENHA ---

class RecuperarSenhaPayload(BaseModel):
    email: EmailStr


class RedefinirSenhaPayload(BaseModel):
    email: EmailStr
    token: str
    nova_senha: str


# Armazenamento em memória (em produção, usar banco de dados dedicado ou Redis)
_tokens_recuperacao = {}


@router.post("/recuperar-senha")
def solicitar_recuperacao_senha(dados: RecuperarSenhaPayload, db: Session = Depends(get_db)):
    """Envia um token de recuperação para o email cadastrado."""
    usuario = db.query(Usuario).filter(Usuario.email == dados.email).first()

    # Sempre retorna sucesso para não revelar se o email existe
    if not usuario:
        return {"msg": "Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação."}

    # Gera token de 6 dígitos
    token = f"{secrets.randbelow(1000000):06d}"
    _tokens_recuperacao[dados.email] = {
        "token": token,
        "expira": datetime.utcnow() + timedelta(minutes=30),
    }

    # Envia o token por e-mail (não expõe no response)
    try:
        subject = "Recuperação de senha"
        body = (
            "Olá!\n\n"
            "Use o código abaixo para redefinir sua senha:\n"
            f"{token}\n\n"
            "Se você não solicitou, ignore este e-mail." 
        )
        send_email(dados.email, subject, body)
    except Exception:
        # Mantém resposta genérica para não revelar info e evitar quebra do fluxo.
        pass

    return {
        "msg": "Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.",
    }



@router.post("/redefinir-senha")
def redefinir_senha(dados: RedefinirSenhaPayload, db: Session = Depends(get_db)):
    """Redefine a senha usando o token de recuperação."""
    usuario = db.query(Usuario).filter(Usuario.email == dados.email).first()

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    # Verifica token
    token_data = _tokens_recuperacao.get(dados.email)
    if not token_data:
        raise HTTPException(status_code=400, detail="Token expirado ou inválido")

    if datetime.utcnow() > token_data["expira"]:
        del _tokens_recuperacao[dados.email]
        raise HTTPException(status_code=400, detail="Token expirado")

    if token_data["token"] != dados.token:
        raise HTTPException(status_code=400, detail="Token inválido")

    # Atualiza senha
    usuario.senha = hash_senha(dados.nova_senha)
    db.commit()

    # Remove token usado
    del _tokens_recuperacao[dados.email]

    return {"msg": "Senha atualizada com sucesso"}


# --- LOGIN POR LINK MÁGICO ---

@router.post("/magic-link")
def solicitar_magic_link(dados: MagicLinkPayload, db: Session = Depends(get_db)):
    """Envia um link mágico para o email cadastrado."""
    usuario = db.query(Usuario).filter(Usuario.email == dados.email).first()

    # Sempre retorna sucesso para não revelar se o email existe
    if not usuario:
        return {"msg": "Se o e-mail estiver cadastrado, enviaremos o link de acesso."}

    # Gera token único
    token = secrets.token_urlsafe(32)
    expires = datetime.utcnow() + timedelta(minutes=15)

    _magic_links[token] = {
        "email": dados.email,
        "expira": expires,
        "usado": False,
    }

    # URL base para o magic link
    base_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
    magic_link = f"{base_url}/login?token={token}"

    # Em produção, aqui enviaria o link por email
    print(f"\n=== MAGIC LINK ===")
    print(f"Para: {dados.email}")
    print(f"Link: {magic_link}")
    print(f"Validade: 15 minutos")
    print(f"================\n")

    return {
        "msg": "Se o e-mail estiver cadastrado, enviaremos o link de acesso.",
        "debug_link": magic_link,  # Remover em produção
    }


@router.post("/verificar-magic-link")
def verificar_magic_link(token: str, db: Session = Depends(get_db)):
    """Verifica o token do link mágico e retorna o token JWT."""
    token_data = _magic_links.get(token)

    if not token_data:
        raise HTTPException(status_code=400, detail="Link expirado ou inválido")

    if datetime.utcnow() > token_data["expira"]:
        del _magic_links[token]
        raise HTTPException(status_code=400, detail="Link expirado")

    if token_data["usado"]:
        raise HTTPException(status_code=400, detail="Link já utilizado")

    # Busca o usuário
    usuario = db.query(Usuario).filter(Usuario.email == token_data["email"]).first()

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    # Marca como usado
    token_data["usado"] = True
    del _magic_links[token]

    # Gera token JWT
    jwt_token = criar_token({
        "sub": str(usuario.id),
        "role": usuario.role
    })

    return {
        "token": jwt_token,
        "nome": usuario.nome,
        "role": usuario.role
    }