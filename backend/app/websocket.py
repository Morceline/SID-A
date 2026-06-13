"""backend/app/websocket.py

# Implementa um WebSocket simples (ConnectionManager em memória).
# Serve pra manter conexões abertas em /ws e consumir mensagens do cliente.
# Broadcast existe como método, mas a rota não tem “router” de mensagens ainda.

Implementação do WebSocket do SID-A.

Objetivo:
- Manter conexões ativas de clientes conectados ao endpoint /ws
- Receber mensagens (o loop consome receive_text)
- Possibilitar broadcast (quando futuramente alguma rotina precisar empurrar eventos)

Arquitetura:
- Aqui existe um ConnectionManager simples e em memória.
- Em produção, se houver múltiplas instâncias, broadcast precisaria de um pub/sub (Redis, etc.).
"""

from fastapi import APIRouter, WebSocket
from typing import List

router = APIRouter()


class ConnectionManager:
   
    # Mantém lista em memória com as conexões ativas.
    # Pra um projeto pequeno/MVP isso é ok; pra escala precisaria de pub/sub.

    """Gerencia a lista de WebSockets conectados."""

    def __init__(self):
        # Armazena os WebSockets aceitos.
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        """Aceita conexão e registra o socket ativo."""
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        """Remove socket da lista quando a conexão termina."""
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        """Envia uma mensagem para todos os sockets ativos."""
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                # Conexões podem ficar “corrompidas” ou fechadas sem aviso.
                # Neste caso, ignoramos para não quebrar o loop de broadcast.
                pass


manager = ConnectionManager()


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """Endpoint WebSocket principal.

    Loop:
    - Conecta e aguarda mensagens do cliente.
    - O recebimento é “consumido” para manter a conexão viva.

    Observação:
    - Atualmente não há lógica de roteamento de mensagens recebidas.
    - A função existe para suportar envio/broadcast futuramente.
    """

    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except Exception:
        # Qualquer erro encerra a conexão.
        pass
    finally:
        manager.disconnect(websocket)

