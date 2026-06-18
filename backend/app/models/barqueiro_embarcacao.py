from sqlalchemy import Column, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database.connection import Base


class BarqueiroEmbarcacao(Base):
    __tablename__ = "barqueiro_embarcacoes"

    id = Column(Integer, primary_key=True, index=True)

    barqueiro_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    embarcacao_id = Column(Integer, ForeignKey("embarcacoes.id"), nullable=False, index=True)

    __table_args__ = (
        UniqueConstraint("barqueiro_id", "embarcacao_id", name="uq_barqueiro_embarcacao"),
    )

    barqueiro = relationship("Usuario", back_populates="barqueiro_embarcacoes", foreign_keys=[barqueiro_id])
    embarcacao = relationship("Embarcacao", back_populates="barqueiros_embarcacao", foreign_keys=[embarcacao_id])

