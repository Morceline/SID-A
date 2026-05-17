from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.database.connection import Base
import datetime

class Viagem(Base):
    __tablename__ = "viagens"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=True) 
    
    # Novos campos logísticos do seu roteiro
    origem = Column(String, nullable=False)
    destino = Column(String, nullable=False)
    status = Column(String, default="Pendente", nullable=False) # Pendente, Em andamento, Finalizada, etc.
    data_partida = Column(DateTime, default=datetime.datetime.utcnow)
    data_chegada = Column(DateTime, nullable=True)
    
    usuario_id = Column(Integer, ForeignKey("usuarios.id"))

    # Relacionamentos 
    usuario = relationship("Usuario", back_populates="viagens")
    eventos = relationship("Evento", back_populates="viagem", cascade="all, delete-orphan")