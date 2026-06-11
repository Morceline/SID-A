from datetime import timedelta
import math

from app.models.encomenda import Encomenda
from app.models.evento import Evento
from app.models.ocorrencia import Ocorrencia
from app.models.viagem import Viagem

PENALIDADES_MINUTOS = {
    "atraso": 60,
    "desvio de rota": 45,
    "desvio": 45,
    "pausa": 30,
    "manutenção": 120,
    "manutencao": 120,
    "sistema": 15,
}


def calcular_distancia(lat1, lon1, lat2, lon2):
    """Calcula distância em km entre dois pontos usando fórmula de Haversine."""
    R = 6371  # Raio da Terra em km

    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    c = 2 * math.asin(math.sqrt(a))

    return R * c


def obter_velocidade_media_historica(db, viagem_id: int = None) -> float | None:
    """
    RN05 - Calcula velocidade média baseada em viagens anteriores.
    Se viagem_id for passado, usa eventos dessa viagem. Caso contrário, usa média de todas.
    """
    query = db.query(
        Evento.latitude,
        Evento.longitude,
        Evento.capturado_em
    ).filter(
        Evento.latitude.isnot(None),
        Evento.longitude.isnot(None),
        Evento.capturado_em.isnot(None)
    ).order_by(Evento.capturado_em)

    if viagem_id:
        query = query.filter(Evento.viagem_id == viagem_id)

    eventos = query.all()

    if len(eventos) < 2:
        return None

    total_dist = 0
    total_tempo = 0

    for i in range(1, len(eventos)):
        dist = calcular_distancia(
            eventos[i - 1].latitude, eventos[i - 1].longitude,
            eventos[i].latitude, eventos[i].longitude
        )
        tempo = (eventos[i].capturado_em - eventos[i - 1].capturado_em).total_seconds() / 3600  # horas

        if tempo > 0:
            total_dist += dist
            total_tempo += tempo

    if total_tempo == 0:
        return None

    return total_dist / total_tempo  # km/h


def calcular_eta_viagem(db, viagem):
    if not viagem.data_partida:
        return viagem.eta

    base_eta = None

    # RF05 - Calcula ETA com média histórica se houver distância e velocidade
    if viagem.distancia_km and viagem.distancia_km > 0:
        velocidade = viagem.velocidade_media_kmh or obter_velocidade_media_historica(db, viagem.id)

        if velocidade and velocidade > 0:
            tempo_horas = viagem.distancia_km / velocidade
            base_eta = viagem.data_partida + timedelta(hours=tempo_horas)

    # Fallback para cálculo original com duração prevista
    if not base_eta:
        base_eta = viagem.data_partida + timedelta(minutes=viagem.duracao_prevista_minutos or 720)

    # Aplica penalidades por alertas
    alertas = db.query(Ocorrencia).filter(Ocorrencia.viagem_id == viagem.id).all()
    acrescimo = sum(PENALIDADES_MINUTOS.get((alerta.tipo or "").lower(), 0) for alerta in alertas)
    viagem.eta = base_eta + timedelta(minutes=acrescimo)

    # Atualiza ETA de todas as encomendas vinculadas
    for encomenda in db.query(Encomenda).filter(Encomenda.viagem_id == viagem.id).all():
        encomenda.eta = viagem.eta

    return viagem.eta


def aplicar_eta_inicial(viagem):
    if viagem.data_partida and not viagem.eta:
        viagem.eta = viagem.data_partida + timedelta(minutes=viagem.duracao_prevista_minutos or 720)
    return viagem
