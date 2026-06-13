"""backend/app/main.py

# Arquivo de entrada (entrypoint) da API FastAPI.
# Ele monta a aplicação, registra middleware (CORS), importa models
# (pra garantir que o SQLAlchemy saiba das tabelas) e inclui todos os routers.

Ponto de entrada da API FastAPI do SID-A.

Responsabilidades principais:
- Inicializar aplicação FastAPI
- Configurar CORS (para permitir integração do frontend durante desenvolvimento)
- Garantir criação/ajuste do schema em ambiente de desenvolvimento
- Incluir routers por domínio (auth, usuários, viagens, etc.)
- Incluir router de WebSocket para /ws

Nota de arquitetura:
- O backend está organizado em camadas simples:
  * routes/: endpoints HTTP
  * services/: regras e lógica (ex.: auth_service, processamento, ETA)
  * models/: entidades SQLAlchemy
  * schemas/: DTOs/Pydantic para validação de entrada/saída
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Cria o app e já prepara CORS/routers.
# Em dev, permite tudo; em produção, o ideal é restringir por domínio.


from app.database.connection import Base, engine

# Import explícito de modelos/rotas para garantir que metadata e routers fiquem registrados.
# (Em SQLAlchemy, os modelos precisam ser importados para o Base.metadata ter conhecimento.)
from app.models import viagem, evento, usuario, embarcacao, encomenda  # noqa: F401
from app.routes import eventos, auth, usuarios
from app.routes import embarcacoes, viagens, encomendas, alertas
from app.websocket import router, manager  # manager é usado pelo websocket
from app.models.ocorrencia import Ocorrencia  # noqa: F401
from app.routes import ocorrencias, relatorios


# --- Schema de desenvolvimento (migrações simples)
# Observação:
# - Este projeto usa uma estratégia “defensiva” para desenvolvimento.
# - Quando o schema evolui (novas colunas), evita erros do tipo “coluna não existe”
#   através de um guard que tenta assegurar/ajustar o esquema.
try:
    from app.database.schema_guard import ensure_development_schema

    ensure_development_schema(engine)
except Exception:
    # Se falhar, ao menos as tabelas base serão criadas pelo metadata.
    pass

# Cria as tabelas no banco (baseado em models importados acima)
Base.metadata.create_all(bind=engine)


# --- Aplicação
app = FastAPI(title="SID-A API")


# --- Configuração de CORS
# Para desenvolvimento, o CORS está liberado. Em produção, restrinja allow_origins.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Rotas por domínio
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(eventos.router, prefix="/eventos", tags=["eventos"])
app.include_router(usuarios.router, prefix="/usuarios", tags=["usuarios"])

# WebSocket
app.include_router(router, prefix="/ws", tags=["websocket"])

# Domínios de negócio
app.include_router(ocorrencias.router, prefix="/ocorrencias", tags=["ocorrencias"])
app.include_router(embarcacoes.router, prefix="/embarcacoes", tags=["embarcacoes"])
app.include_router(viagens.router, prefix="/viagens", tags=["viagens"])
app.include_router(encomendas.router, prefix="/encomendas", tags=["encomendas"])
app.include_router(alertas.router, prefix="/alertas", tags=["alertas"])
app.include_router(relatorios.router, prefix="/relatorios", tags=["relatorios"])


@app.get("/")
def home():
    """Endpoint de healthcheck simples."""

    return {"mensagem": "SID-A rodando com banco e CORS habilitado"}

