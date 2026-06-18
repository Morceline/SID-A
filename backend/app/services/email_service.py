"""Serviço centralizado para envio de e-mails.

Objetivo:
- Não expor códigos no response.
- Permitir que, em produção, o envio seja feito via SMTP/Google (futuro).

Implementação atual:
- Se variáveis de ambiente NÃO estiverem configuradas, opera em modo "mock".
- Em modo mock, registra logs no console (sem lançar erro), para não quebrar fluxo.

Variáveis sugeridas:
- EMAIL_PROVIDER: "smtp" (ou "google" futuramente)
- SMTP_HOST
- SMTP_PORT (ex: 587)
- SMTP_USER
- SMTP_PASS
- EMAIL_FROM (ex: "no-reply@seudominio.com")
"""

import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


def _get_env(name: str, default=None):
    val = os.getenv(name)
    return default if val is None else val


def send_email(to_email: str, subject: str, body: str) -> None:
    """Envia um e-mail. Em ausência de configuração, faz mock."""

    provider = (_get_env("EMAIL_PROVIDER", "smtp") or "smtp").lower()
    email_from = _get_env("EMAIL_FROM", "")

    # Config SMTP
    smtp_host = _get_env("SMTP_HOST", "")
    smtp_port = int(_get_env("SMTP_PORT", "587") or "587")
    smtp_user = _get_env("SMTP_USER", "")
    smtp_pass = _get_env("SMTP_PASS", "")

    # Se não estiver configurado, opera em mock (sem enviar).
    if provider == "smtp":
        if not (smtp_host and smtp_user and smtp_pass and email_from):
            print("[email_service] MOCK send_email (SMTP não configurado)")
            print(f"[email_service] to={to_email}")
            print(f"[email_service] subject={subject}")
            print(f"[email_service] body={body}")
            return

        msg = MIMEMultipart()
        msg["From"] = email_from
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "plain", "utf-8"))

        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.sendmail(email_from, [to_email], msg.as_string())

        return

    # Futuro: provider == "google"
    print(f"[email_service] MOCK send_email (provider={provider} não implementado)")
    print(f"[email_service] to={to_email}")
    print(f"[email_service] subject={subject}")
    print(f"[email_service] body={body}")
    return

