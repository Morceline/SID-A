import bcrypt


def hash_senha(senha: str) -> str:
    if not isinstance(senha, str):
        raise ValueError("Senha inválida")

    senha_bytes = senha.encode("utf-8")

    if len(senha_bytes) > 72:
        raise ValueError("Senha muito longa, use no máximo 72 bytes")

    return bcrypt.hashpw(senha_bytes, bcrypt.gensalt()).decode("utf-8")


def verificar_senha(senha: str, hash_senha: str) -> bool:
    if not senha or not hash_senha:
        return False

    return bcrypt.checkpw(senha.encode("utf-8"), hash_senha.encode("utf-8"))
