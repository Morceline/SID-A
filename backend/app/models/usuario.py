from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    senha = Column(String, nullable=False)

    cpf = Column(String, nullable=True)
    telefone = Column(String, nullable=True)
    sexo = Column(String, nullable=True)
    foto = Column(String, nullable=True)

    role = Column(String, default="usuarioBase", nullable=False)
    embarcacao_id = Column(Integer, ForeignKey("embarcacoes.id"), nullable=True, index=True)

    embarcacao = relationship("Embarcacao", back_populates="barqueiros")
    viagens = relationship("Viagem", back_populates="barqueiro", foreign_keys="Viagem.usuario_id")
    encomendas = relationship("Encomenda", back_populates="cliente", foreign_keys="Encomenda.cliente_id")
