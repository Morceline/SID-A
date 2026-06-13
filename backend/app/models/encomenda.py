from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Encomenda(Base):
    __tablename__ = "encomendas"

    id = Column(Integer, primary_key=True, index=True)
    descricao = Column(String, nullable=False)
    peso = Column(Float, nullable=False, default=0)
    origem = Column(String, nullable=False)
    destino = Column(String, nullable=False)
    status = Column(String, default="aguardando_partida", nullable=False)
    eta = Column(DateTime, nullable=True)

    viagem_id = Column(Integer, ForeignKey("viagens.id"), nullable=True, index=True)
    cliente_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True, index=True)

    viagem = relationship("Viagem", back_populates="encomendas")
    cliente = relationship("Usuario", back_populates="encomendas", foreign_keys=[cliente_id])
