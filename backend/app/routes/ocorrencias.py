from fastapi import APIRouter
from app.database.connection import SessionLocal
from app.models.ocorrencia import Ocorrencia
from app.websocket import manager 

router = APIRouter()

@router.post("/")
async def criar_ocorrencia(tipo: str, descricao: str):
    db = SessionLocal()
    try:
        nova = Ocorrencia(
            tipo=tipo,
            descricao=descricao
        )
        db.add(nova)
        db.commit()

        # Dispara evento assíncrono para todas as conexões WebSocket ativas
        await manager.broadcast(f"Nova ocorrência: {tipo}")
        
        return {"status": "ok"}
    finally:
        db.close()