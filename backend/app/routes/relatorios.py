from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from fpdf import FPDF
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.models.encomenda import Encomenda
from app.models.usuario import Usuario
from app.models.viagem import Viagem
from app.models.embarcacao import Embarcacao
from app.models.evento import Evento
from app.models.ocorrencia import Ocorrencia
from app.services.deps import get_db, is_admin, normalize_role, require_roles

router = APIRouter()


class RelatorioPayload(BaseModel):
    tipo: str  # "viagens", "encomendas", "usuarios", "embarcacoes", "alertas"
    usuario_id: Optional[int] = None
    viagem_id: Optional[int] = None
    encomenda_id: Optional[int] = None


class PDFCustomizado(FPDF):
    def header(self):
        self.set_font("Arial", "B", 15)
        self.cell(0, 10, "SID-A - Relatorio Operacional", 0, 1, "C")
        self.set_font("Arial", "I", 10)
        self.cell(0, 10, f"Gerado em: {datetime.now().strftime('%d/%m/%Y %H:%M')}", 0, 1, "C")
        self.ln(5)

    def titulo(self, texto: str):
        self.set_font("Arial", "B", 12)
        self.cell(0, 10, texto, 0, 1, "L")
        self.ln(2)

    def linha(self, label: str, valor: str):
        self.set_font("Arial", "", 10)
        self.cell(50, 8, label, 0, 0)
        self.cell(0, 8, valor or "-", 0, 1)
        self.ln(2)

    def separador(self):
        self.ln(3)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(5)


@router.post("/gerar-pdf")
def gerar_relatorio_pdf(
    dados: RelatorioPayload,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_roles("admin", "barqueiro", "cliente", "varejista")),
):
    """
    RF13 - Gera relatório em formato PDF containing operacional information.
    """
    pdf = PDFCustomizado()
    pdf.add_page()

    role = normalize_role(usuario.role)

    if dados.tipo == "viagens":
        _gerar_pdf_viagens(pdf, db, usuario, role, dados.viagem_id)

    elif dados.tipo == "encomendas":
        _gerar_pdf_encomendas(pdf, db, usuario, role, dados.encomenda_id)

    elif dados.tipo == "usuarios":
        if not is_admin(usuario):
            raise HTTPException(status_code=403, detail="Acesso restrito a administradores")
        _gerar_pdf_usuarios(pdf, db)

    elif dados.tipo == "embarcacoes":
        if not is_admin(usuario):
            raise HTTPException(status_code=403, detail="Acesso restrito a administradores")
        _gerar_pdf_embarcacoes(pdf, db)

    elif dados.tipo == "alertas":
        _gerar_pdf_alertas(pdf, db, usuario, role)

    else:
        raise HTTPException(status_code=400, detail="Tipo de relatório inválido")

    # Retorna o PDF como streaming
    output = pdf.output(dest="S").encode("latin-1")

    return StreamingResponse(
        content=[output],
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=relatorio_{dados.tipo}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        },
    )


def _gerar_pdf_viagens(pdf, db, usuario, role, viagem_id=None):
    query = db.query(Viagem)

    if role in {"cliente", "varejista"}:
        query = query.join(Encomenda, Encomenda.viagem_id == Viagem.id).filter(Encomenda.cliente_id == usuario.id)

    elif role == "barqueiro":
        query = query.filter(Viagem.usuario_id == usuario.id)

    if viagem_id:
        query = query.filter(Viagem.id == viagem_id)

    viagens = query.order_by(Viagem.data_partida.desc()).all()

    pdf.titulo("Relatório de Viagens")

    for v in viagens:
        pdf.linha("Viagem", f"#{v.id}")
        pdf.linha("Origem", v.origem or "-")
        pdf.linha("Destino", v.destino or "-")
        pdf.linha("Partida", v.data_partida.strftime("%d/%m/%Y %H:%M") if v.data_partida else "-")
        pdf.linha("Chegada", v.data_chegada.strftime("%d/%m/%Y %H:%M") if v.data_chegada else "-")
        pdf.linha("Status", v.status or "-")
        pdf.linha("ETA", v.eta.strftime("%d/%m/%Y %H:%M") if v.eta else "-")

        eventos = db.query(Evento).filter(Evento.viagem_id == v.id).count()
        pdf.linha("Eventos registrados", str(eventos))

        alertas = db.query(Ocorrencia).filter(Ocorrencia.viagem_id == v.id).count()
        pdf.linha("Alertas", str(alertas))

        pdf.separador()

    if not viagens:
        pdf.cell(0, 10, "Nenhuma viagem encontrada.", 0, 1)


def _gerar_pdf_encomendas(pdf, db, usuario, role, encomenda_id=None):
    query = db.query(Encomenda)

    if role in {"cliente", "varejista"}:
        query = query.filter(Encomenda.cliente_id == usuario.id)

    elif role == "barqueiro":
        query = query.join(Viagem, Viagem.id == Encomenda.viagem_id).filter(Viagem.usuario_id == usuario.id)

    if encomenda_id:
        query = query.filter(Encomenda.id == encomenda_id)

    encomendas = query.order_by(Encomenda.id).all()

    pdf.titulo("Relatório de Encomendas")

    for e in encomendas:
        pdf.linha("Encomenda", f"#{e.id}")
        pdf.linha("Descricao", e.descricao or "-")
        pdf.linha("Peso", f"{e.peso} kg" if e.peso else "-")
        pdf.linha("Origem", e.origem or "-")
        pdf.linha("Destino", e.destino or "-")
        pdf.linha("Status", e.status or "-")
        pdf.linha("ETA", e.eta.strftime("%d/%m/%Y %H:%M") if e.eta else "-")
        pdf.linha("Viagem", f"#{e.viagem_id}" if e.viagem_id else "-")

        pdf.separador()

    if not encomendas:
        pdf.cell(0, 10, "Nenhuma encomenda encontrada.", 0, 1)


def _gerar_pdf_usuarios(pdf, db):
    usuarios = db.query(Usuario).order_by(Usuario.id).all()

    pdf.titulo("Relatório de Usuarios")

    for u in usuarios:
        pdf.linha("Usuario", f"#{u.id}")
        pdf.linha("Nome", u.nome or "-")
        pdf.linha("Email", u.email or "-")
        pdf.linha("Perfil", u.role or "-")

        pdf.separador()

    if not usuarios:
        pdf.cell(0, 10, "Nenhum usuario encontrado.", 0, 1)


def _gerar_pdf_embarcacoes(pdf, db):
    embarcacoes = db.query(Embarcacao).order_by(Embarcacao.id).all()

    pdf.titulo("Relatório de Embarcacoes")

    for e in embarcacoes:
        pdf.linha("Embarcacao", f"#{e.id}")
        pdf.linha("Nome", e.nome or "-")
        pdf.linha("Tipo", e.tipo or "-")
        pdf.linha("Capacidade", f"{e.capacidade} kg" if e.capacidade else "-")
        pdf.linha("Status", e.status or "-")

        pdf.separador()

    if not embarcacoes:
        pdf.cell(0, 10, "Nenhuma embarcação encontrada.", 0, 1)


def _gerar_pdf_alertas(pdf, db, usuario, role):
    query = db.query(Ocorrencia)

    if role == "barqueiro":
        query = query.join(Viagem, Viagem.id == Ocorrencia.viagem_id).filter(Viagem.usuario_id == usuario.id)

    elif role in {"cliente", "varejista"}:
        query = query.join(Viagem, Viagem.id == Ocorrencia.viagem_id).join(
            Encomenda, Encomenda.viagem_id == Viagem.id
        ).filter(Encomenda.cliente_id == usuario.id)

    alertas = query.order_by(Ocorrencia.data_criacao.desc()).all()

    pdf.titulo("Relatório de Alertas")

    for a in alertas:
        pdf.linha("Alerta", f"#{a.id}")
        pdf.linha("Tipo", a.tipo or "-")
        pdf.linha("Mensagem", a.mensagem or "-")
        pdf.linha("Data", a.data_criacao.strftime("%d/%m/%Y %H:%M") if a.data_criacao else "-")
        pdf.linha("Resolvido", "Sim" if a.resolvido else "Não")
        pdf.linha("Viagem", f"#{a.viagem_id}" if a.viagem_id else "-")

        pdf.separador()

    if not alertas:
        pdf.cell(0, 10, "Nenhum alerta encontrado.", 0, 1)