from sqlalchemy import Column, Integer, String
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

    role = Column(String, default="cliente", nullable=False)

    viagens = relationship("Viagem", back_populates="usuario", cascade="all, delete-orphan")