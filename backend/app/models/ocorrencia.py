from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Ocorrencia(Base):
    __tablename__ = "ocorrencias"

    id = Column(Integer, primary_key=True, index=True)
    viagem_id = Column(Integer, ForeignKey("viagens.id"), nullable=True, index=True)
    tipo = Column(String, nullable=False)
    mensagem = Column(String, nullable=False)
    descricao = Column(String, nullable=True)
    origem = Column(String, default="manual", nullable=False)
    data_criacao = Column(DateTime, default=datetime.utcnow, nullable=False)
    resolvido = Column(Boolean, default=False, nullable=False)

    viagem = relationship("Viagem", back_populates="alertas")
