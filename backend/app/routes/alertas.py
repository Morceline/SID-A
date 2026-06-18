from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.models.encomenda import Encomenda
from app.models.ocorrencia import Ocorrencia
from app.models.usuario import Usuario
from app.models.viagem import Viagem
from app.models.barqueiro_embarcacao import BarqueiroEmbarcacao
from app.services.deps import get_db, is_admin, normalize_role, require_roles
from app.services.eta import calcular_eta_viagem
from app.services.serializers import alerta_dict

router = APIRouter()


class AlertaPayload(BaseModel):
    viagem_id: Optional[int] = None
    tipo: str
    mensagem: Optional[str] = None
    descricao: Optional[str] = None


TIPOS_VALIDOS = {"atraso", "desvio de rota", "pausa", "manutenção", "manutencao", "sistema"}


def alertas_por_usuario(db: Session, usuario: Usuario):
    if is_admin(usuario):
        return db.query(Ocorrencia)

    role = normalize_role(usuario.role)

    if role == "barqueiro":
        # Regras:
        # - Viagens onde o barqueiro está como usuario_id (1-para-1)
        # - Viagens onde a embarcação da viagem pertence a qualquer embarcação vinculada ao barqueiro (N:N)
        base = db.query(Ocorrencia).join(Viagem, Viagem.id == Ocorrencia.viagem_id)

        query = base.filter(Viagem.usuario_id == usuario.id)

        # N:N via barqueiro_embarcacoes
        embarcacoes_ids = (
            db.query(BarqueiroEmbarcacao.embarcacao_id)
            .filter(BarqueiroEmbarcacao.barqueiro_id == usuario.id)
            .all()
        )
        ids = [row[0] for row in embarcacoes_ids if row and row[0] is not None]
        if ids:
            query = query.union(base.filter(Viagem.embarcacao_id.in_(ids)))

        return query

    if role in {"cliente", "varejista"}:
        return (
            db.query(Ocorrencia)
            .join(Viagem, Viagem.id == Ocorrencia.viagem_id)
            .join(Encomenda, Encomenda.viagem_id == Viagem.id)
            .filter(Encomenda.cliente_id == usuario.id)
        )

    return db.query(Ocorrencia).filter(False)


@router.get("")
def listar_alertas(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro", "cliente", "varejista")),
):
    return [alerta_dict(alerta) for alerta in alertas_por_usuario(db, usuario).order_by(Ocorrencia.data_criacao.desc()).all()]


@router.get("/me")
def listar_meus_alertas(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro", "cliente", "varejista")),
):
    return listar_alertas(db, usuario)


@router.post("")
def registrar_alerta_manual(
    dados: AlertaPayload,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("barqueiro")),
):
    tipo = dados.tipo.lower()

    if tipo not in TIPOS_VALIDOS:
        raise HTTPException(status_code=400, detail="Tipo de alerta inválido")

    viagem = None
    if dados.viagem_id:
        viagem = db.query(Viagem).filter(Viagem.id == dados.viagem_id).first()

    if viagem and viagem.usuario_id != usuario.id and viagem.embarcacao_id != usuario.embarcacao_id:
        raise HTTPException(status_code=403, detail="Viagem não vinculada ao barqueiro")

    alerta = Ocorrencia(
        viagem_id=dados.viagem_id,
        tipo=tipo,
        mensagem=dados.mensagem or dados.descricao or f"Alerta de {tipo} registrado manualmente.",
        descricao=dados.descricao,
        origem="manual",
    )

    db.add(alerta)
    if viagem:
        calcular_eta_viagem(db, viagem)
    db.commit()
    db.refresh(alerta)
    return alerta_dict(alerta)


@router.delete("/{alerta_id}")
def excluir_alerta(
    alerta_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro")),
):
    alerta = db.query(Ocorrencia).filter(Ocorrencia.id == alerta_id).first()

    if not alerta:
        raise HTTPException(status_code=404, detail="Alerta não encontrado")

    # Barqueiros só podem excluir alertas vinculados às suas viagens
    if usuario.role == "barqueiro" and alerta.viagem_id:
        viagem = db.query(Viagem).filter(Viagem.id == alerta.viagem_id).first()
        if viagem and viagem.usuario_id != usuario.id:
            raise HTTPException(status_code=403, detail="Não autorizado a excluir este alerta")

    db.delete(alerta)
    db.commit()
    return {"msg": "Alerta excluído com sucesso"}


@router.put("/{alerta_id}")
def atualizar_alerta(
    alerta_id: int,
    dados: AlertaPayload,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro")),
):
    alerta = db.query(Ocorrencia).filter(Ocorrencia.id == alerta_id).first()

    if not alerta:
        raise HTTPException(status_code=404, detail="Alerta não encontrado")

    # Barqueiros só podem editar alertas vinculados às suas viagens
    if usuario.role == "barqueiro" and alerta.viagem_id:
        viagem = db.query(Viagem).filter(Viagem.id == alerta.viagem_id).first()
        if viagem and viagem.usuario_id != usuario.id:
            raise HTTPException(status_code=403, detail="Não autorizado a editar este alerta")

    if dados.tipo:
        alerta.tipo = dados.tipo.lower()
    if dados.mensagem:
        alerta.mensagem = dados.mensagem
    if dados.descricao:
        alerta.descricao = dados.descricao

    db.commit()
    db.refresh(alerta)
    return alerta_dict(alerta)
