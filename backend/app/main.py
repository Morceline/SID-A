from fastapi import FastAPI, WebSocket  # <-- Adicionado o WebSocket aqui
from fastapi.middleware.cors import CORSMiddleware 
from app.database.connection import Base, engine
from app.models import viagem, evento, usuario, embarcacao, encomenda
from app.routes import eventos, auth, usuario as usuario_routes
from app.websocket import router, manager 
from app.models.ocorrencia import Ocorrencia
from app.routes import ocorrencias


# Cria/atualiza o esquema de desenvolvimento (migrações simples)
# Obs: isso evita erros como "coluna ... não existe" quando o modelo evoluiu.
try:
    from app.database.schema_guard import ensure_development_schema
    ensure_development_schema(engine)
except Exception:
    # Se falhar, pelo menos as tabelas base serão criadas pelo metadata.
    pass

# Cria as tabelas no banco de dados
Base.metadata.create_all(bind=engine)


app = FastAPI(title="SID-A API")

# --- CONFIGURAÇÃO DE CORS 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"], 
)

# Registrando as rotas
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(eventos.router, prefix="/eventos", tags=["eventos"])
app.include_router(usuario_routes.router, prefix="/usuario", tags=["usuario"])
app.include_router(router, prefix="/ws", tags=["websocket"])
app.include_router(ocorrencias.router, prefix="/ocorrencias", tags=["ocorrencias"])

@app.get("/")
def home():
    return {"mensagem": "SID-A rodando com banco e CORS habilitado"}
