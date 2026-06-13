from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models.evento import Evento
from app.models.viagem import Viagem
from app.services.deps import get_db, require_roles
from app.services.eta import calcular_eta_viagem
from app.services.serializers import evento_dict

router = APIRouter()


@router.post("/evento")
def criar_evento(
    lat: float,
    lon: float,
    viagem_id: int,
    tipo: str = "posicao",
    velocidade: float | None = None,
    db: Session = Depends(get_db),
    _usuario=Depends(require_roles("admin", "barqueiro")),
):
    viagem = db.query(Viagem).filter(Viagem.id == viagem_id).first()

    if not viagem:
        raise HTTPException(status_code=404, detail="Viagem não encontrada")

    evento = Evento(viagem_id=viagem_id, latitude=lat, longitude=lon, tipo=tipo, velocidade=velocidade)
    db.add(evento)
    calcular_eta_viagem(db, viagem)
    db.commit()
    db.refresh(evento)
    return evento_dict(evento)


@router.get("/eventos")
def listar_eventos(db: Session = Depends(get_db), _usuario=Depends(require_roles("admin"))):
    eventos = db.query(Evento).order_by(Evento.capturado_em.desc()).all()
    return [evento_dict(evento) for evento in eventos]


@router.get("/viagem/{viagem_id}/eventos")
def eventos_por_viagem(viagem_id: int, db: Session = Depends(get_db), _usuario=Depends(require_roles("admin", "barqueiro", "cliente", "varejista"))):
    eventos = db.query(Evento).filter(Evento.viagem_id == viagem_id).order_by(Evento.capturado_em).all()
    return [evento_dict(evento) for evento in eventos]


@router.get("/viagem/{viagem_id}/eta")
def eta_viagem(viagem_id: int, db: Session = Depends(get_db), _usuario=Depends(require_roles("admin", "barqueiro", "cliente", "varejista"))):
    viagem = db.query(Viagem).filter(Viagem.id == viagem_id).first()

    if not viagem:
        raise HTTPException(status_code=404, detail="Viagem não encontrada")

    eta = calcular_eta_viagem(db, viagem)
    db.commit()
    return {"eta": eta.isoformat() if eta else None}
