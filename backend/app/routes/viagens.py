from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.models.embarcacao import Embarcacao
from app.models.encomenda import Encomenda
from app.models.evento import Evento
from app.models.usuario import Usuario
from app.models.viagem import Viagem
from app.services.deps import get_db, is_admin, normalize_role, require_roles
from app.services.eta import aplicar_eta_inicial, calcular_eta_viagem
from app.services.serializers import evento_dict, viagem_dict

router = APIRouter()


class ViagemPayload(BaseModel):
    origem: str
    destino: str
    data_partida: Optional[datetime] = None
    data_chegada: Optional[datetime] = None
    status: str = "programada"
    embarcacao_id: Optional[int] = None
    usuario_id: Optional[int] = None
    barqueiro_id: Optional[int] = None
    duracao_prevista_minutos: int = 720
    tipo_carga: Optional[str] = None
    origem_lat: Optional[float] = None
    origem_lon: Optional[float] = None
    destino_lat: Optional[float] = None
    destino_lon: Optional[float] = None
    encomenda_ids: Optional[list[int]] = None


class ViagemUpdate(BaseModel):
    origem: Optional[str] = None
    destino: Optional[str] = None
    data_partida: Optional[datetime] = None
    data_chegada: Optional[datetime] = None
    status: Optional[str] = None
    embarcacao_id: Optional[int] = None
    usuario_id: Optional[int] = None
    barqueiro_id: Optional[int] = None
    duracao_prevista_minutos: Optional[int] = None
    tipo_carga: Optional[str] = None
    origem_lat: Optional[float] = None
    origem_lon: Optional[float] = None
    destino_lat: Optional[float] = None
    destino_lon: Optional[float] = None


def viagem_query_por_usuario(db: Session, usuario: Usuario):
    if is_admin(usuario):
        return db.query(Viagem)

    role = normalize_role(usuario.role)

    if role == "barqueiro":
        query = db.query(Viagem).filter(Viagem.usuario_id == usuario.id)
        if usuario.embarcacao_id:
            query = query.union(db.query(Viagem).filter(Viagem.embarcacao_id == usuario.embarcacao_id))
        return query

    if role in {"cliente", "varejista"}:
        return db.query(Viagem).join(Encomenda, Encomenda.viagem_id == Viagem.id).filter(Encomenda.cliente_id == usuario.id)

    return db.query(Viagem).filter(False)


@router.get("")
def listar_viagens(db: Session = Depends(get_db), usuario: Usuario = Depends(require_roles("admin", "barqueiro", "cliente", "varejista"))):
    viagens = viagem_query_por_usuario(db, usuario).order_by(Viagem.id).all()
    return [viagem_dict(viagem) for viagem in viagens]


@router.get("/minhas")
def listar_minhas_viagens(db: Session = Depends(get_db), usuario: Usuario = Depends(require_roles("admin", "barqueiro"))):
    viagens = viagem_query_por_usuario(db, usuario).order_by(Viagem.data_partida.desc()).all()
    return [viagem_dict(viagem) for viagem in viagens]


@router.get("/me")
def listar_minhas_viagens_alias(db: Session = Depends(get_db), usuario: Usuario = Depends(require_roles("admin", "barqueiro"))):
    return listar_minhas_viagens(db, usuario)


@router.post("")
def criar_viagem(dados: ViagemPayload, db: Session = Depends(get_db), _admin: Usuario = Depends(require_roles("admin"))):
    payload = dados.model_dump()
    payload["usuario_id"] = payload.pop("barqueiro_id") or payload.get("usuario_id")
    if not payload["data_partida"]:
        payload["data_partida"] = datetime.utcnow()

    # Calcula data_chegada baseada na data_partida e duracao_prevista_minutos
    if not payload.get("data_chegada") and payload.get("data_partida"):
        duracao = payload.get("duracao_prevista_minutos", 720)
        payload["data_chegada"] = payload["data_partida"] + timedelta(minutes=duracao)

    # Extrai encomenda_ids antes de criar a viagem
    encomenda_ids = payload.pop("encomenda_ids", None)

    # Valida capacidade de peso se houver embarcação e encomendas
    if payload.get("embarcacao_id") and encomenda_ids:
        embarcacao = db.query(Embarcacao).filter(Embarcacao.id == payload["embarcacao_id"]).first()
        if embarcacao:
            peso_total = 0
            for enc_id in encomenda_ids:
                encomenda = db.query(Encomenda).filter(Encomenda.id == enc_id).first()
                if encomenda:
                    peso_total += encomenda.peso or 0
            if peso_total > embarcacao.capacidade:
                raise HTTPException(
                    status_code=400,
                    detail=f"Peso total das encomendas ({peso_total} kg) excede a capacidade da embarcação ({embarcacao.capacidade} kg)"
                )

    viagem = Viagem(**payload)
    aplicar_eta_inicial(viagem)
    db.add(viagem)
    db.flush()  # Para obter o ID da viagem antes de vincular encomendas

    # Vincula encomendas à viagem
    if encomenda_ids:
        for enc_id in encomenda_ids:
            encomenda = db.query(Encomenda).filter(Encomenda.id == enc_id).first()
            if encomenda:
                encomenda.viagem_id = viagem.id

    db.commit()
    db.refresh(viagem)
    return viagem_dict(viagem)


@router.put("/{viagem_id}")
def atualizar_viagem(
    viagem_id: int,
    dados: ViagemUpdate,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    viagem = db.query(Viagem).filter(Viagem.id == viagem_id).first()

    if not viagem:
        raise HTTPException(status_code=404, detail="Viagem não encontrada")

    payload = dados.model_dump(exclude_unset=True)
    if "barqueiro_id" in payload:
        payload["usuario_id"] = payload.pop("barqueiro_id")

    for campo, valor in payload.items():
        setattr(viagem, campo, valor)

    calcular_eta_viagem(db, viagem)
    db.commit()
    db.refresh(viagem)
    return viagem_dict(viagem)


@router.delete("/{viagem_id}")
def remover_viagem(viagem_id: int, db: Session = Depends(get_db), _admin: Usuario = Depends(require_roles("admin"))):
    viagem = db.query(Viagem).filter(Viagem.id == viagem_id).first()

    if not viagem:
        raise HTTPException(status_code=404, detail="Viagem não encontrada")

    db.delete(viagem)
    db.commit()
    return {"status": "removida"}


@router.get("/{viagem_id}/historico")
def historico_viagem(
    viagem_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro", "cliente", "varejista")),
):
    viagem = viagem_query_por_usuario(db, usuario).filter(Viagem.id == viagem_id).first()

    if not viagem:
        raise HTTPException(status_code=404, detail="Viagem não encontrada ou sem permissão")

    eventos = db.query(Evento).filter(Evento.viagem_id == viagem_id).order_by(Evento.capturado_em).all()
    return [evento_dict(evento) for evento in eventos]
