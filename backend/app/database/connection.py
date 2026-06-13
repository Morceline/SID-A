from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = "postgresql://postgres:40028922@localhost:5432/sida"

# URL de conexão do Postgres.
# Em produção, o ideal é substituir por variáveis de ambiente (env secrets).

engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(bind=engine)

Base = declarative_base()