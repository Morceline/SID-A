from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Embarcacao(Base):
    __tablename__ = "embarcacoes"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    tipo = Column(String, nullable=False)
    capacidade = Column(Integer, nullable=False, default=0)
    status = Column(String, default="disponivel", nullable=False)

    viagens = relationship("Viagem", back_populates="embarcacao", cascade="all, delete-orphan")
    barqueiros = relationship("Usuario", back_populates="embarcacao")

    # N:N com barqueiros via tabela `barqueiro_embarcacoes`
    barqueiros_embarcacao = relationship(
        "BarqueiroEmbarcacao",
        back_populates="embarcacao",
        cascade="all, delete-orphan",
    )

