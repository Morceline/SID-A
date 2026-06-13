from datetime import datetime, timedelta

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Viagem(Base):
    __tablename__ = "viagens"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=True)
    origem = Column(String, nullable=False)
    destino = Column(String, nullable=False)
    origem_lat = Column(Float, nullable=True)
    origem_lon = Column(Float, nullable=True)
    destino_lat = Column(Float, nullable=True)
    destino_lon = Column(Float, nullable=True)
    tipo_carga = Column(String, nullable=True)

    # Campos para RN05 - ETA com média histórica
    distancia_km = Column(Float, nullable=True)  # Distância total em km
    velocidade_media_kmh = Column(Float, nullable=True)  # Velocidade média km/h

    status = Column(String, default="programada", nullable=False)
    data_partida = Column(DateTime, default=datetime.utcnow, nullable=False)
    data_chegada = Column(DateTime, nullable=True)
    duracao_prevista_minutos = Column(Integer, default=720, nullable=False)
    eta = Column(DateTime, default=lambda: datetime.utcnow() + timedelta(hours=12), nullable=True)

    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True, index=True)
    embarcacao_id = Column(Integer, ForeignKey("embarcacoes.id"), nullable=True, index=True)

    barqueiro = relationship("Usuario", back_populates="viagens", foreign_keys=[usuario_id])
    embarcacao = relationship("Embarcacao", back_populates="viagens")
    encomendas = relationship("Encomenda", back_populates="viagem", cascade="all, delete-orphan")
    eventos = relationship("Evento", back_populates="viagem", cascade="all, delete-orphan")
    alertas = relationship("Ocorrencia", back_populates="viagem", cascade="all, delete-orphan")
