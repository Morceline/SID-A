"""Testes unitários para o módulo de segurança."""
import pytest
from app.services.security import hash_senha, verificar_senha


class TestSecurity:
    """Testes para funções de segurança."""

    @pytest.mark.unit
    def test_hash_senha_valida(self):
        """Teste: hash de senha válido."""
        senha = "Senha@123"
        hash_result = hash_senha(senha)

        assert hash_result is not None
        assert isinstance(hash_result, str)
        assert len(hash_result) > 0

    @pytest.mark.unit
    def test_hash_senha_diferentes_geram_hashs_diferentes(self):
        """Teste: senhas diferentes geram hashes diferentes."""
        hash1 = hash_senha("Senha@123")
        hash2 = hash_senha("Senha@456")

        assert hash1 != hash2

    @pytest.mark.unit
    def test_hash_senha_invalida_nao_string(self):
        """Teste: senha que não é string levanta erro."""
        with pytest.raises(ValueError, match="Senha inválida"):
            hash_senha(123)

    @pytest.mark.unit
    def test_hash_senha_muito_longa(self):
        """Teste: senha muito longa levanta erro."""
        senha_longa = "a" * 73
        with pytest.raises(ValueError, match="Senha muito longa"):
            hash_senha(senha_longa)

    @pytest.mark.unit
    def test_verificar_senha_correta(self):
        """Teste: verificação de senha correta."""
        senha = "Senha@123"
        hash_salvo = hash_senha(senha)

        assert verificar_senha(senha, hash_salvo) is True

    @pytest.mark.unit
    def test_verificar_senha_incorreta(self):
        """Teste: verificação de senha incorreta."""
        senha_correta = "Senha@123"
        senha_incorreta = "Senha@456"
        hash_salvo = hash_senha(senha_correta)

        assert verificar_senha(senha_incorreta, hash_salvo) is False

    @pytest.mark.unit
    def test_verificar_senha_vazia(self):
        """Teste: verificação com senha vazia."""
        assert verificar_senha("", "hash_valido") is False

    @pytest.mark.unit
    def test_verificar_senha_hash_vazio(self):
        """Teste: verificação com hash vazio."""
        assert verificar_senha("senha", "") is False

    @pytest.mark.unit
    def test_verificar_senha_none(self):
        """Teste: verificação com valores None."""
        assert verificar_senha(None, "hash") is False
        assert verificar_senha("senha", None) is False