"""Testes de integração para autenticação."""
import pytest
from unittest.mock import patch, MagicMock


@pytest.mark.integration
def test_register_email_duplicado(client, test_user_data):
    """Teste: registro com email duplicado."""
    # Primeiro registro
    response = client.post("/auth/register", json=test_user_data)
    # Aceita 200 (criado) ou 400 (duplicado)

    # Segundo registro com mesmo email
    response2 = client.post("/auth/register", json=test_user_data)

    assert response2.status_code == 400


@pytest.mark.integration
def test_login_credenciais_invalidas(client):
    """Teste: login com credenciais inválidas."""
    dados_login = {
        "email": "invalido@exemplo.com",
        "senha": "senha_errada"
    }

    response = client.post("/auth/login", json=dados_login)

    assert response.status_code == 401


@pytest.mark.integration
def test_register_campos_obrigatorios(client):
    """Teste: registro com campos faltando."""
    dados_invalidos = {
        "email": "teste@exemplo.com"
        #Faltando nome e senha
    }

    response = client.post("/auth/register", json=dados_invalidos)

    # FastAPI retorna 422 para validação
    assert response.status_code == 422


@pytest.mark.integration
def test_login_campos_obrigatorios(client):
    """Teste: login com campos faltando."""
    dados_invalidos = {
        "email": "teste@exemplo.com"
        # Falta senha
    }

    response = client.post("/auth/login", json=dados_invalidos)

    assert response.status_code == 422


@pytest.mark.integration
def test_recuperar_senha_email_nao_existe(client):
    """Teste: recuperação para email não cadastrado."""
    dados = {"email": "naoexiste@exemplo.com"}

    response = client.post("/auth/recuperar-senha", json=dados)

    # Não revela se o email existe
    assert response.status_code == 200
    assert "msg" in response.json()


@pytest.mark.integration
def test_redefinir_senha_token_invalido(client):
    """Teste: redefinição com token inválido."""
    dados = {
        "email": "teste@exemplo.com",
        "token": "000000",
        "nova_senha": "NovaSenha@123"
    }

    response = client.post("/auth/redefinir-senha", json=dados)

    # Token inválido ou expirado
    assert response.status_code in [400, 404]


@pytest.mark.integration
def test_options_register(client):
    """Teste: preflight CORS para register."""
    response = client.options("/auth/register")

    assert response.status_code == 200


@pytest.mark.integration
def test_options_login(client):
    """Teste: preflight CORS para login."""
    response = client.options("/auth/login")

    assert response.status_code == 200