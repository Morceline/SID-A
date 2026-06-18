from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.models.embarcacao import Embarcacao
from app.models.encomenda import Encomenda
from app.models.usuario import Usuario
from app.services.auth_service import registrar_usuario
from app.services.deps import get_db, get_usuario_logado, require_roles
from app.services.security import hash_senha
from app.services.serializers import usuario_dict

router = APIRouter()


class UsuarioCreateAdmin(BaseModel):
    nome: str
    email: EmailStr
    senha: str
    role: str = "usuarioBase"
    cpf: Optional[str] = None
    telefone: Optional[str] = None
    sexo: Optional[str] = None


class UsuarioUpdateAdmin(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    senha: Optional[str] = None
    role: Optional[str] = None
    cpf: Optional[str] = None
    telefone: Optional[str] = None
    sexo: Optional[str] = None

    # Compatibilidade (schema legado)
    embarcacao_id: Optional[int] = None
    encomenda_id: Optional[int] = None

    # Novos campos para permitir vínculos múltiplos
    embarcacao_ids: Optional[list[int]] = None
    encomenda_ids: Optional[list[int]] = None



class UsuarioUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    cpf: Optional[str] = None
    telefone: Optional[str] = None
    sexo: Optional[str] = None
    senha: Optional[str] = None


class VinculoPayload(BaseModel):
    tipo: str
    usuario_id: Optional[int] = None
    embarcacao_id: Optional[int] = None
    viagem_id: Optional[int] = None
    encomenda_id: Optional[int] = None


# ---------- Rotas do usuário logado ----------

@router.get("/me")
def buscar_meu_perfil(
    usuario_logado: Usuario = Depends(get_usuario_logado)
):
    return usuario_dict(usuario_logado)


@router.put("/me")
def atualizar_meu_perfil(
    dados: UsuarioUpdate,
    usuario_logado: Usuario = Depends(get_usuario_logado),
    db: Session = Depends(get_db)
):
    if dados.nome is not None:
        usuario_logado.nome = dados.nome
    if dados.cpf is not None:
        usuario_logado.cpf = dados.cpf
    if dados.telefone is not None:
        usuario_logado.telefone = dados.telefone
    if dados.sexo is not None:
        usuario_logado.sexo = dados.sexo
    if dados.senha is not None and dados.senha:
        usuario_logado.senha = hash_senha(dados.senha)

    db.commit()

    return {"status": "sucesso"}


# ---------- Rotas de admin ----------

@router.get("")
def listar_usuarios(db: Session = Depends(get_db), _admin: Usuario = Depends(require_roles("admin"))):
    return [usuario_dict(usuario) for usuario in db.query(Usuario).order_by(Usuario.id).all()]


@router.post("")
def criar_usuario(dados: UsuarioCreateAdmin, db: Session = Depends(get_db), _admin: Usuario = Depends(require_roles("admin"))):
    usuario = registrar_usuario(db, dados)

    if not usuario:
        raise HTTPException(status_code=400, detail="E-mail já cadastrado")

    usuario.cpf = dados.cpf
    usuario.telefone = dados.telefone
    usuario.sexo = dados.sexo
    db.commit()
    db.refresh(usuario)
    return usuario_dict(usuario)


@router.put("/{usuario_id}")
def atualizar_usuario(
    usuario_id: int,
    dados: UsuarioUpdateAdmin,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    for campo in ["nome", "email", "role", "cpf", "telefone", "sexo", "embarcacao_id"]:
        valor = getattr(dados, campo)
        if valor is not None:
            setattr(usuario, campo, valor)

    # Vincular embarcações para barqueiro NÃO é mais permitido aqui.
    # A regra nova é: a disponibilidade/vínculo ocorre no ato de criar a viagem (via viagem.embarcacao_id).
    # Mantemos compatibilidade de schema: se vier embarcacao_ids/embarcacao_id, ignoramos.

    # (intencionalmente vazio)



    # Vincular múltiplas encomendas (cliente/varejista): exclusividade por encomenda
    if getattr(dados, "encomenda_ids", None) is not None:
        encomenda_ids = [int(x) for x in (dados.encomenda_ids or [])]

        # Remove vínculo das encomendas que estavam com este usuário, mas não estão na lista
        db.query(Encomenda).filter(
            Encomenda.cliente_id == usuario_id,
            ~Encomenda.id.in_(encomenda_ids) if len(encomenda_ids) > 0 else True,
        ).update({Encomenda.cliente_id: None}, synchronize_session=False)

        # Aplica vínculo nas selecionadas
        if encomenda_ids:
            encomendas = db.query(Encomenda).filter(Encomenda.id.in_(encomenda_ids)).all()
            if len(encomendas) != len(encomenda_ids):
                raise HTTPException(status_code=404, detail="Uma ou mais encomendas não foram encontradas")
            for encomenda in encomendas:
                encomenda.cliente_id = usuario_id

    # Compatibilidade: singular
    elif dados.encomenda_id is not None:
        encomenda = db.query(Encomenda).filter(Encomenda.id == dados.encomenda_id).first()
        if not encomenda:
            raise HTTPException(status_code=404, detail="Encomenda não encontrada")
        encomenda.cliente_id = usuario_id


    if dados.senha:
        usuario.senha = hash_senha(dados.senha)

    db.commit()
    db.refresh(usuario)
    return usuario_dict(usuario)


@router.delete("/{usuario_id}")
def remover_usuario(usuario_id: int, db: Session = Depends(get_db), _admin: Usuario = Depends(require_roles("admin"))):
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    try:
        db.delete(usuario)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Não foi possível remover usuário: este usuário tem registros vinculados")

    return {"status": "removido"}


@router.post("/vinculos")
def criar_vinculo(dados: VinculoPayload, db: Session = Depends(get_db), _admin: Usuario = Depends(require_roles("admin"))):
    tipo = dados.tipo.lower()

    if tipo == "barqueiro_embarcacao":
        usuario = db.query(Usuario).filter(Usuario.id == dados.usuario_id).first()
        embarcacao = db.query(Embarcacao).filter(Embarcacao.id == dados.embarcacao_id).first()
        if not usuario or not embarcacao:
            raise HTTPException(status_code=404, detail="Barqueiro ou embarcação não encontrado")
        usuario.role = "barqueiro"
        usuario.embarcacao_id = embarcacao.id

    elif tipo == "cliente_encomenda":
        usuario = db.query(Usuario).filter(Usuario.id == dados.usuario_id).first()
        encomenda = db.query(Encomenda).filter(Encomenda.id == dados.encomenda_id).first()
        if not usuario or not encomenda:
            raise HTTPException(status_code=404, detail="Cliente ou encomenda não encontrado")
        usuario.role = "cliente"
        encomenda.cliente_id = usuario.id

    elif tipo == "viagem_embarcacao":
        from app.models.viagem import Viagem

        viagem = db.query(Viagem).filter(Viagem.id == dados.viagem_id).first()
        embarcacao = db.query(Embarcacao).filter(Embarcacao.id == dados.embarcacao_id).first()
        if not viagem or not embarcacao:
            raise HTTPException(status_code=404, detail="Viagem ou embarcação não encontrada")
        viagem.embarcacao_id = embarcacao.id

    else:
        raise HTTPException(status_code=400, detail="Tipo de vínculo inválido")

    db.commit()
    return {"status": "vinculo_salvo", "tipo": dados.tipo}
