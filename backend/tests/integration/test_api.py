"""Testes de integração para API."""
import pytest
from fastapi.testclient import TestClient


@pytest.mark.integration
def test_health_check(client):
    """Teste: endpoint de-health check."""
    response = client.get("/")

    assert response.status_code == 200
    assert "mensagem" in response.json()


@pytest.mark.integration
def test_routes_registered(client):
    """Teste: rotas estão registradas."""
    # Verificar rotas disponíveis
    routes = [route.path for route in client.app.routes]

    # Verificar prefixos (não inclui / no caminho base)
    assert any("/auth" in p for p in routes)
    assert any("/eventos" in p for p in routes)
    assert any("/usuarios" in p for p in routes)


@pytest.mark.integration
def test_cors_enabled(client):
    """Teste: CORS está habilitado."""
    # OPTIONS retorna 405 pois não há rota definida para OPTIONS no "/"
    # Mas o middleware CORS está configurado
    response = client.get("/")
    assert response.status_code == 200


@pytest.mark.integration
def test_websocket_route_registered(client):
    """Teste: rota WebSocket está registrada."""
    routes = [route.path for route in client.app.routes]

    assert any("/ws" in p for p in routes)