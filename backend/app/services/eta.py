from datetime import timedelta

from app.models.encomenda import Encomenda
from app.models.ocorrencia import Ocorrencia

PENALIDADES_MINUTOS = {
    "atraso": 60,
    "desvio de rota": 45,
    "desvio": 45,
    "pausa": 30,
    "manutenção": 120,
    "manutencao": 120,
    "sistema": 15,
}


def calcular_eta_viagem(db, viagem):
    if not viagem.data_partida:
        return viagem.eta

    base = viagem.data_partida + timedelta(minutes=viagem.duracao_prevista_minutos or 720)
    alertas = db.query(Ocorrencia).filter(Ocorrencia.viagem_id == viagem.id).all()
    acrescimo = sum(PENALIDADES_MINUTOS.get((alerta.tipo or "").lower(), 0) for alerta in alertas)
    viagem.eta = base + timedelta(minutes=acrescimo)

    for encomenda in db.query(Encomenda).filter(Encomenda.viagem_id == viagem.id).all():
        encomenda.eta = viagem.eta

    return viagem.eta


def aplicar_eta_inicial(viagem):
    if viagem.data_partida and not viagem.eta:
        viagem.eta = viagem.data_partida + timedelta(minutes=viagem.duracao_prevista_minutos or 720)
    return viagem
