import bcrypt

def hash_senha(senha: str) -> str:
    print("DEBUG senha recebida:", senha)
    print("DEBUG tipo:", type(senha))

    if not isinstance(senha, str):
        raise ValueError(f"Senha inválida. Tipo: {type(senha)}")

    senha_bytes = senha.encode("utf-8")

    print("DEBUG tamanho bytes:", len(senha_bytes))

    if len(senha_bytes) > 72:
        raise ValueError("Senha muito longa (máx 72 bytes)")

    hashed = bcrypt.hashpw(senha_bytes, bcrypt.gensalt())

    return hashed.decode("utf-8")

def verificar_senha(senha: str, hash_senha: str) -> bool:
    if not senha or not hash_senha:
        return False

    return bcrypt.checkpw(
        senha.encode("utf-8"),
        hash_senha.encode("utf-8")
    )