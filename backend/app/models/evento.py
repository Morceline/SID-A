from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Evento(Base):
    __tablename__ = "eventos"

    id = Column(Integer, primary_key=True, index=True)
    viagem_id = Column(Integer, ForeignKey("viagens.id"), nullable=False, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    velocidade = Column(Float, nullable=True)
    sinal = Column(Boolean, default=True, nullable=False)
    tipo = Column(String, default="posicao", nullable=False)
    origem = Column(String, default="simulador", nullable=False)
    capturado_em = Column(DateTime, default=datetime.utcnow, nullable=False)
    recebido_em = Column(DateTime, default=datetime.utcnow, nullable=False)

    viagem = relationship("Viagem", back_populates="eventos")
