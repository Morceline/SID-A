"""Configurações e fixtures compartilhadas para os testes."""
import pytest
import sys
from pathlib import Path
from unittest.mock import MagicMock, AsyncMock
from fastapi.testclient import TestClient

# Adicionar o diretório app ao path
sys.path.insert(0, str(Path(__file__).parent.parent / "app"))


@pytest.fixture
def mock_db_session():
    """Fixture para sessão de banco de dados simulada."""
    session = MagicMock()
    return session


@pytest.fixture
def mock_request():
    """Fixture para request simulado."""
    request = MagicMock()
    request.app = MagicMock()
    return request


@pytest.fixture
def client():
    """Fixture para TestClient do FastAPI."""
    from app.main import app
    return TestClient(app)


@pytest.fixture
def test_user_data():
    """Dados de usuário para testes."""
    return {
        "email": "teste@exemplo.com",
        "nome": "Usuario Teste",
        "senha": "Senha@123",
        "role": "cliente"
    }


@pytest.fixture
def test_viagem_data():
    """Dados de viagem para testes."""
    return {
        "embarcacao_id": 1,
        "origem_id": 1,
        "destino_id": 2,
        "data_partida": "2026-06-15T08:00:00",
        "data_chegada": "2026-06-15T12:00:00",
        "capacidade": 10
    }


@pytest.fixture
def test_encomenda_data():
    """Dados de encomenda para testes."""
    return {
        "remetente_id": 1,
        "destinatario_id": 2,
        "viagem_id": 1,
        "descricao": "Pacote de teste",
        "peso": 2.5,
        "dimensoes": {"comprimento": 30, "largura": 20, "altura": 15}
    }


@pytest.fixture
def test_auth_token():
    """Token de autenticação simulado para testes."""
    return "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test_token"


@pytest.fixture
def auth_headers(auth_token):
    """Cabeçalhos de autenticação para requisições."""
    return {"Authorization": auth_token}


@pytest.fixture
def mock_user():
    """Usuário simulado para testes."""
    user = MagicMock()
    user.id = 1
    user.email = "teste@exemplo.com"
    user.nome = "Usuario Teste"
    user.role = "cliente"
    user.ativo = True
    return user


@pytest.fixture
def mock_embarcacao():
    """Embarcação simulada para testes."""
    embarcacao = MagicMock()
    embarcacao.id = 1
    embarcacao.nome = "Barco Teste"
    embarcacao.capacidade = 20
    embarcacao.tipo = "lancha"
    return embarcacao


@pytest.fixture
def mock_viagem():
    """Viagem simulada para testes."""
    viagem = MagicMock()
    viagem.id = 1
    viagem.embarcacao_id = 1
    viagem.origem_id = 1
    viagem.destino_id = 2
    viagem.status = "agendada"
    return viagem