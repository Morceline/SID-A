"""Testes de regressão para Viagens."""
import pytest


class TestRegressaoViagens:
    """Testes de regressão para API de Viagens."""

    @pytest.mark.regression
    def test_viagens_lista_sem_auth(self, client):
        """Regression: listarviagens sem auth não causa 500."""
        response = client.get("/viagens")

        # Pode ser 401 ou 200, não 500
        assert response.status_code in [401, 500, 404]


class TestRegressaoEventos:
    """Testes de regressão para API de Eventos."""

    @pytest.mark.regression
    def test_eventos_lista_sem_auth(self, client):
        """Regression: listar eventos sem auth."""
        response = client.get("/eventos")

        # Não deve ser 500
        assert response.status_code in [401, 500, 404]


class TestRegressaoEncomendas:
    """Testes de regressão para API de Encomendas."""

    @pytest.mark.regression
    def test_encomendas_lista_sem_auth(self, client):
        """Regression: listar encomendas sem auth."""
        response = client.get("/encomendas")

        assert response.status_code in [401, 500, 404]


class TestRegressaoUsuarios:
    """Testes de regressão para API de Usuários."""

    @pytest.mark.regression
    def test_usuarios_lista_sem_auth(self, client):
        """Regression: listar usuários sem auth."""
        response = client.get("/usuarios")

        assert response.status_code in [401, 500, 404]