from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.models.embarcacao import Embarcacao
from app.models.usuario import Usuario
from app.services.deps import get_db, require_roles
from app.services.serializers import embarcacao_dict

router = APIRouter()


class EmbarcacaoPayload(BaseModel):
    nome: str
    tipo: str
    capacidade: int
    status: str = "disponivel"


class EmbarcacaoUpdate(BaseModel):
    nome: Optional[str] = None
    tipo: Optional[str] = None
    capacidade: Optional[int] = None
    status: Optional[str] = None


@router.get("")
def listar_embarcacoes(db: Session = Depends(get_db), _admin: Usuario = Depends(require_roles("admin"))):
    return [embarcacao_dict(item) for item in db.query(Embarcacao).order_by(Embarcacao.id).all()]


@router.post("")
def criar_embarcacao(
    dados: EmbarcacaoPayload,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    embarcacao = Embarcacao(**dados.model_dump())
    db.add(embarcacao)
    db.commit()
    db.refresh(embarcacao)
    return embarcacao_dict(embarcacao)


@router.put("/{embarcacao_id}")
def atualizar_embarcacao(
    embarcacao_id: int,
    dados: EmbarcacaoUpdate,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    embarcacao = db.query(Embarcacao).filter(Embarcacao.id == embarcacao_id).first()

    if not embarcacao:
        raise HTTPException(status_code=404, detail="Embarcação não encontrada")

    for campo, valor in dados.model_dump(exclude_unset=True).items():
        setattr(embarcacao, campo, valor)

    db.commit()
    db.refresh(embarcacao)
    return embarcacao_dict(embarcacao)


@router.delete("/{embarcacao_id}")
def remover_embarcacao(
    embarcacao_id: int,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("admin")),
):
    embarcacao = db.query(Embarcacao).filter(Embarcacao.id == embarcacao_id).first()

    if not embarcacao:
        raise HTTPException(status_code=404, detail="Embarcação não encontrada")

    try:
        db.delete(embarcacao)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Não foi possível remover embarcação: esta embarcação tem registros vinculados")

    return {"status": "removida"}
