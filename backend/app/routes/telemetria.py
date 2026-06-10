from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.models.evento import Evento
from app.models.ocorrencia import Ocorrencia
from app.models.usuario import Usuario
from app.models.viagem import Viagem
from app.services.deps import get_db, is_admin, require_roles
from app.services.eta import calcular_eta_viagem
from app.services.serializers import alerta_dict, evento_dict, viagem_dict

router = APIRouter()


class TelemetriaPayload(BaseModel):
    viagem_id: int
    latitude: float
    longitude: float
    velocidade: Optional[float] = None
    sinal: bool = True
    tipo: str = "posicao"
    capturado_em: Optional[datetime] = None


def pode_registrar_telemetria(usuario: Usuario, viagem: Viagem) -> bool:
    if is_admin(usuario):
        return True

    return viagem.usuario_id == usuario.id or (usuario.embarcacao_id is not None and viagem.embarcacao_id == usuario.embarcacao_id)


def mensagem_alerta(tipo: str, evento: Evento) -> str:
    if tipo == "pausa":
        return "Possível pausa detectada pelo histórico de velocidade da embarcação."
    if tipo == "atraso":
        return "Atraso detectado a partir da telemetria recebida."
    if tipo == "desvio de rota":
        return "Desvio de rota detectado a partir da telemetria recebida."
    if tipo in {"manutencao", "manutenção"}:
        return "Evento de manutenção informado pela embarcação."
    return f"Evento de {tipo} registrado automaticamente."


def processar_telemetria(db: Session, dados: TelemetriaPayload, usuario: Usuario):
    viagem = db.query(Viagem).filter(Viagem.id == dados.viagem_id).first()

    if not viagem:
        raise HTTPException(status_code=404, detail="Viagem não encontrada")

    if not pode_registrar_telemetria(usuario, viagem):
        raise HTTPException(status_code=403, detail="Viagem não vinculada ao usuário")

    evento = Evento(
        viagem_id=dados.viagem_id,
        latitude=dados.latitude,
        longitude=dados.longitude,
        velocidade=dados.velocidade,
        sinal=dados.sinal,
        tipo=dados.tipo,
        capturado_em=dados.capturado_em or datetime.utcnow(),
        recebido_em=datetime.utcnow(),
        origem="simulador",
    )
    db.add(evento)

    if viagem.status in {"programada", "pendente", "Pendente"}:
        viagem.status = "em_andamento"

    alerta = None
    tipo_alerta = None
    tipo_evento = dados.tipo.lower()

    if tipo_evento in {"atraso", "desvio de rota", "desvio", "pausa", "manutencao", "manutenção"}:
        tipo_alerta = "desvio de rota" if tipo_evento == "desvio" else tipo_evento
    elif dados.velocidade is not None and dados.velocidade < 2:
        tipo_alerta = "pausa"

    if tipo_alerta:
        alerta = Ocorrencia(
            viagem_id=viagem.id,
            tipo=tipo_alerta,
            mensagem=mensagem_alerta(tipo_alerta, evento),
            origem="sistema",
        )
        db.add(alerta)
        calcular_eta_viagem(db, viagem)

    db.commit()
    db.refresh(evento)
    db.refresh(viagem)

    return {
        "evento": evento_dict(evento),
        "alerta": alerta_dict(alerta) if alerta else None,
        "viagem": viagem_dict(viagem),
    }


@router.post("")
def receber_telemetria(
    dados: TelemetriaPayload,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro")),
):
    return processar_telemetria(db, dados, usuario)


@router.post("/lote")
def receber_lote_telemetria(
    lote: List[TelemetriaPayload],
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro")),
):
    processados = []
    alertas = []

    for item in lote:
        resultado = processar_telemetria(db, item, usuario)
        processados.append(resultado["evento"])
        if resultado["alerta"]:
            alertas.append(resultado["alerta"])

    return {
        "status": "lote_processado",
        "eventos_processados": len(processados),
        "alertas_gerados": alertas,
        "eventos": processados,
    }
