import bcrypt
from app.models.usuario import Usuario
from app.services.security import hash_senha, verificar_senha
from app.services.token import criar_token


# Service de autenticação/cadastro.
# É aqui que a lógica faz: criar usuário (hash na senha) e autenticar (verifica senha + gera JWT).

def registrar_usuario(db, dados):

    # Cria um usuário novo se o email ainda não existir.
    # Senha é hasheada antes de salvar.
    
    usuario_existente = db.query(Usuario).filter(Usuario.email == dados.email).first()

    # Se já existe, retorna None (a rota decide como responder).

    if usuario_existente:
        return None

    novo_usuario = Usuario(
        nome=dados.nome,
        email=dados.email,
        senha=hash_senha(dados.senha),
        role=dados.role
    )

    db.add(novo_usuario)
    db.commit()
    db.refresh(novo_usuario)

    return novo_usuario


def autenticar_usuario(db, dados):
    user = db.query(Usuario).filter(Usuario.email == dados.email).first()

    if not user:
        return None

    if not verificar_senha(dados.senha, user.senha):
        return None

    token = criar_token({
        "sub": str(user.id),
        "role": user.role
    })

    return {
        "user": user,
        "token": token
    }