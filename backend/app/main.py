from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware # IMPORTANTE
from app.database.connection import Base, engine
from app.models import viagem, evento, usuario # Certifique-se de incluir o modelo usuario
from app.routes import eventos, auth, usuario as usuario_routes

# Cria as tabelas no banco de dados
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SID-A API")

# --- CONFIGURAÇÃO DE CORS 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], # Permite o Frontend React
    allow_credentials=True,
    allow_methods=["*"], # Permite POST, GET, PUT, OPTIONS, etc.
    allow_headers=["*"], # Permite todos os cabeçalhos
)

# Registrando as rotas
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(eventos.router, prefix="/eventos", tags=["eventos"])
app.include_router(usuario_routes.router, prefix="/usuario", tags=["usuario"])

@app.get("/")
def home():
    return {"mensagem": "SID-A rodando com banco e CORS habilitado"}