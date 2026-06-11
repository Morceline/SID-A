"""Testes unitários para o módulo de ETA."""
import pytest
from datetime import datetime, timedelta
from unittest.mock import MagicMock
from app.services.eta import (
    calcular_distancia,
    obter_velocidade_media_historica,
    calcular_eta_viagem,
    aplicar_eta_inicial
)


class TestCalcularDistancia:
    """Testes para função de cálculo de distância."""

    @pytest.mark.unit
    def test_calcular_distancia_mesmo_ponto(self):
        """Teste: distância entre pontos iguais é zero."""
        # Manaus (-3.1, -60.0) para Manaus (-3.1, -60.0)
        dist = calcular_distancia(-3.1, -60.0, -3.1, -60.0)
        assert dist == 0

    @pytest.mark.unit
    def test_calcular_distancia_dois_pontos_conhecidos(self):
        """Teste: distância entre dois pontos conhecidos."""
        # Manaus para Itacoatiara (~150km)
        dist = calcular_distancia(-3.1, -60.0, -3.3, -58.0)
        # O resultado deve ser aproximadamente 230km
        assert dist > 200 and dist < 250

    @pytest.mark.unit
    def test_calcular_distancia_latitude_negativa(self):
        """Teste: distância com latitudes negativas."""
        dist = calcular_distancia(-3.1, -60.0, -3.5, -60.0)
        assert dist > 0

    @pytest.mark.unit
    def test_calcular_distancia_reverso(self):
        """Teste: distância é igual nos dois sentidos."""
        dist1 = calcular_distancia(-3.1, -60.0, -3.5, -58.0)
        dist2 = calcular_distancia(-3.5, -58.0, -3.1, -60.0)
        assert abs(dist1 - dist2) < 0.01


class TestObterVelocidadeMedia:
    """Testes para velocidade média histórica."""

    @pytest.mark.unit
    def test_obter_velocidade_sem_eventos(self):
        """Teste: sem eventos retorna None."""
        db = MagicMock()
        db.query.return_value.filter.return_value.order_by.return_value.all.return_value = []

        resultado = obter_velocidade_media_historica(db)

        assert resultado is None

    @pytest.mark.unit
    def test_obter_velocidade_poucos_eventos(self):
        """Teste: menos de 2 eventos retorna None."""
        evento = MagicMock()
        evento.latitude = -3.1
        evento.longitude = -60.0
        evento.capturado_em = datetime.now()

        db = MagicMock()
        db.query.return_value.filter.return_value.order_by.return_value.all.return_value = [evento]

        resultado = obter_velocidade_media_historica(db)

        assert resultado is None


class TestCalcularETA:
    """Testes para cálculo de ETA."""

    @pytest.mark.unit
    def test_calcular_eta_sem_data_partida(self):
        """Teste: sem data de partida usa ETA existente."""
        viagem = MagicMock()
        viagem.data_partida = None
        viagem.eta = datetime(2026, 6, 15, 12, 0, 0)

        db = MagicMock()
        resultado = calcular_eta_viagem(db, viagem)

        assert resultado == viagem.eta

    @pytest.mark.unit
    def test_calcular_eta_com_distancia(self):
        """Teste: ETA cálculo com distância."""
        viagem = MagicMock()
        viagem.id = 1
        viagem.data_partida = datetime(2026, 6, 15, 8, 0, 0)
        viagem.distancia_km = 100
        viagem.velocidade_media_kmh = 50
        viagem.duracao_prevista_minutos = None
        viagem.eta = None

        db = MagicMock()
        db.query.return_value.filter.return_value.all.return_value = []

        resultado = calcular_eta_viagem(db, viagem)

        # 100km / 50km/h = 2h, então ETA = 10:00
        assert resultado.hour == 10

    @pytest.mark.unit
    def test_calcular_eta_sem_distancia_com_duracao(self):
        """Teste: ETA com duração prevista (fallback)."""
        viagem = MagicMock()
        viagem.id = 1
        viagem.data_partida = datetime(2026, 6, 15, 8, 0, 0)
        viagem.distancia_km = None
        viagem.velocidade_media_kmh = None
        viagem.duracao_prevista_minutos = 120  # 2 horas
        viagem.eta = None

        db = MagicMock()
        db.query.return_value.filter.return_value.all.return_value = []

        resultado = calcular_eta_viagem(db, viagem)

        # 8:00 + 2h = 10:00
        assert resultado.hour == 10


class TestAplicarETAInicial:
    """Testes para aplicação de ETA inicial."""

    @pytest.mark.unit
    def test_aplicar_eta_sem_data_partida(self):
        """Teste: sem data de partida não altera."""
        viagem = MagicMock()
        viagem.data_partida = None
        viagem.eta = None
        viagem.duracao_prevista_minutos = 60

        resultado = aplicar_eta_inicial(viagem)

        assert resultado.eta is None

    @pytest.mark.unit
    def test_aplicar_eta_com_eta_existente(self):
        """Teste: com ETA existente não sobrescreve."""
        eta_existente = datetime(2026, 6, 15, 12, 0, 0)
        viagem = MagicMock()
        viagem.data_partida = datetime(2026, 6, 15, 8, 0, 0)
        viagem.eta = eta_existente
        viagem.duracao_prevista_minutos = 60

        resultado = aplicar_eta_inicial(viagem)

        assert resultado.eta == eta_existente

    @pytest.mark.unit
    def test_aplicar_eta_novo(self):
        """Teste: cria novo ETA."""
        viagem = MagicMock()
        viagem.data_partida = datetime(2026, 6, 15, 8, 0, 0)
        viagem.eta = None
        viagem.duracao_prevista_minutos = 60

        resultado = aplicar_eta_inicial(viagem)

        # 8:00 + 1h = 9:00
        assert resultado.eta.hour == 9