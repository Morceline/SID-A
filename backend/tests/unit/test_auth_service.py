"""Testes unitários para o serviço de autenticação."""
import pytest
from unittest.mock import MagicMock, patch
from app.services.auth_service import autenticar_usuario


class TestAuthService:
    """Testes para funções de autenticação."""

    @pytest.fixture
    def mock_db(self):
        """Fixture para banco de dados simulado."""
        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None
        return db

    @pytest.fixture
    def mock_dados_registro(self):
        """Fixture para dados de registro."""
        dados = MagicMock()
        dados.nome = "Usuario Teste"
        dados.email = "teste@exemplo.com"
        dados.senha = "Senha@123"
        dados.role = "cliente"
        return dados

    @pytest.mark.unit
    def test_autenticar_usuario_nao_existe(self, mock_db):
        """Teste: autenticar usuário que não existe."""
        mock_db.query.return_value.filter.return_value.first.return_value = None

        dados = MagicMock()
        dados.email = "naoexiste@exemplo.com"
        dados.senha = "senha"

        resultado = autenticar_usuario(mock_db, dados)

        assert resultado is None

    @pytest.mark.unit
    @patch("app.services.auth_service.verificar_senha")
    @patch("app.services.auth_service.criar_token")
    def test_autenticar_usuario_senha_incorreta(self, mock_token, mock_verificar, mock_db):
        """Teste: autenticar com senha incorreta."""
        mock_verificar.return_value = False
        mock_token.return_value = "token_falso"

        usuario = MagicMock()
        mock_db.query.return_value.filter.return_value.first.return_value = usuario

        dados = MagicMock()
        dados.email = "teste@exemplo.com"
        dados.senha = "senha_errada"

        resultado = autenticar_usuario(mock_db, dados)

        assert resultado is None

    @pytest.mark.unit
    @patch("app.services.auth_service.verificar_senha")
    @patch("app.services.auth_service.criar_token")
    def test_autenticar_usuario_sucesso(self, mock_token, mock_verificar, mock_db):
        """Teste: autenticar com credenciais corretas."""
        mock_verificar.return_value = True
        mock_token.return_value = "token_valido"

        usuario = MagicMock()
        usuario.id = 1
        usuario.email = "teste@exemplo.com"
        usuario.role = "cliente"
        mock_db.query.return_value.filter.return_value.first.return_value = usuario

        dados = MagicMock()
        dados.email = "teste@exemplo.com"
        dados.senha = "senha_correta"

        resultado = autenticar_usuario(mock_db, dados)

        assert resultado is not None
        assert resultado["token"] == "token_valido"
        assert resultado["user"] == usuario