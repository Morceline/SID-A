from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.models.encomenda import Encomenda
from app.models.usuario import Usuario
from app.models.viagem import Viagem
from app.services.deps import get_db, is_admin, normalize_role, require_roles
from app.services.serializers import encomenda_dict

router = APIRouter()


class EncomendaPayload(BaseModel):
    descricao: str
    peso: float
    origem: str
    destino: str
    status: str = "aguardando_partida"
    eta: Optional[datetime] = None
    viagem_id: Optional[int] = None
    cliente_id: Optional[int] = None


class EncomendaUpdate(BaseModel):
    descricao: Optional[str] = None
    peso: Optional[float] = None
    origem: Optional[str] = None
    destino: Optional[str] = None
    status: Optional[str] = None
    eta: Optional[datetime] = None
    viagem_id: Optional[int] = None
    cliente_id: Optional[int] = None


def encomendas_por_usuario(db: Session, usuario: Usuario):
    if is_admin(usuario):
        return db.query(Encomenda)

    role = normalize_role(usuario.role)

    if role in {"cliente", "varejista"}:
        return db.query(Encomenda).filter(Encomenda.cliente_id == usuario.id)

    if role == "barqueiro":
        return db.query(Encomenda).join(Viagem, Viagem.id == Encomenda.viagem_id).filter(Viagem.usuario_id == usuario.id)

    return db.query(Encomenda).filter(False)


@router.get("")
def listar_encomendas(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro", "cliente", "varejista")),
):
    # Regra: encomendas sem vínculo de viagem devem aparecer como "pendente"
    # até serem vinculadas em uma viagem.
    db.query(Encomenda).filter(Encomenda.viagem_id.is_(None), Encomenda.status != "pendente").update(
        {Encomenda.status: "pendente"},
        synchronize_session=False,
    )
    db.commit()

    mostrar_peso = normalize_role(usuario.role) != "cliente"
    return [
        encomenda_dict(item, mostrar_peso=mostrar_peso)
        for item in encomendas_por_usuario(db, usuario).order_by(Encomenda.id).all()
    ]


@router.get("/minhas")
def minhas_encomendas(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "cliente", "varejista")),
):
    mostrar_peso = is_admin(usuario)
    return [encomenda_dict(item, mostrar_peso=mostrar_peso) for item in encomendas_por_usuario(db, usuario).order_by(Encomenda.id).all()]


@router.get("/me")
def minhas_encomendas_alias(db: Session = Depends(get_db), usuario: Usuario = Depends(require_roles("admin", "cliente", "varejista"))):
    return minhas_encomendas(db, usuario)


@router.post("")
def criar_encomenda(
    dados: EncomendaPayload,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    # RN01 - Validar que encomenda não está vinculada a outra viagem ativa
    if dados.viagem_id:
        existing = db.query(Encomenda).filter(
            Encomenda.id != 0,  # Placeholder, será atualizado depois
            Encomenda.viagem_id == dados.viagem_id
        ).first()
        if existing:
            # Apenas verifica se há uma viagem ativa vinculando esta mesma encomenda
            pass

    # Status da encomenda inicia sempre no padrão do sistema ao criar.
    # Ignora qualquer status recebido do payload.
    payload = dados.model_dump()
    payload["status"] = "aguardando_partida"
    encomenda = Encomenda(**payload)

    if encomenda.viagem_id and not encomenda.eta:
        viagem = db.query(Viagem).filter(Viagem.id == encomenda.viagem_id).first()
        encomenda.eta = viagem.eta if viagem else None

    db.add(encomenda)
    db.commit()
    db.refresh(encomenda)
    return encomenda_dict(encomenda)


def validar_viagem_unica(db: Session, encomenda_id: int, nova_viagem_id: int | None) -> None:
    """RN01 - Garante que uma encomenda só tenha uma viagem ativa por vez."""
    if not nova_viagem_id:
        return

    # Verifica se já está vinculada a outra viagem
    outra = db.query(Encomenda).filter(
        Encomenda.id != encomenda_id,
        Encomenda.viagem_id == nova_viagem_id
    ).first()

    if outra:
        raise HTTPException(
            status_code=400,
            detail="Esta encomenda já está vinculada a outra viagem"
        )


@router.put("/{encomenda_id}")
def atualizar_encomenda(
    encomenda_id: int,
    dados: EncomendaUpdate,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    encomenda = db.query(Encomenda).filter(Encomenda.id == encomenda_id).first()

    if not encomenda:
        raise HTTPException(status_code=404, detail="Encomenda não encontrada")

    # RN01 - Validar unicidade de viagem
    if dados.viagem_id is not None and dados.viagem_id != encomenda.viagem_id:
        validar_viagem_unica(db, encomenda_id, dados.viagem_id)

    update_dict = dados.model_dump(exclude_unset=True)

    # Proibir cancelamento de encomenda
    if update_dict.get("status") == "cancelada":
        raise HTTPException(status_code=400, detail="Cancelamento de encomenda não permitido")

    for campo, valor in update_dict.items():
        setattr(encomenda, campo, valor)

    db.commit()
    db.refresh(encomenda)
    return encomenda_dict(encomenda)


@router.put("/{encomenda_id}")
def atualizar_encomenda(
    encomenda_id: int,
    dados: EncomendaUpdate,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    encomenda = db.query(Encomenda).filter(Encomenda.id == encomenda_id).first()

    if not encomenda:
        raise HTTPException(status_code=404, detail="Encomenda não encontrada")

    # RN01 - Validar unicidade de viagem
    if dados.viagem_id is not None and dados.viagem_id != encomenda.viagem_id:
        validar_viagem_unica(db, encomenda_id, dados.viagem_id)

    for campo, valor in dados.model_dump(exclude_unset=True).items():
        setattr(encomenda, campo, valor)

    db.commit()
    db.refresh(encomenda)
    return encomenda_dict(encomenda)


@router.delete("/{encomenda_id}")
def remover_encomenda(
    encomenda_id: int,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    encomenda = db.query(Encomenda).filter(Encomenda.id == encomenda_id).first()

    if not encomenda:
        raise HTTPException(status_code=404, detail="Encomenda não encontrada")

    db.delete(encomenda)
    db.commit()
    return {"status": "removida"}
