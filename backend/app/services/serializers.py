def iso(value):
    return value.isoformat() if value else None


def usuario_dict(usuario):
    return {
        "id": usuario.id,
        "nome": usuario.nome,
        "email": usuario.email,
        "role": usuario.role,
        "cpf": usuario.cpf,
        "telefone": usuario.telefone,
        "sexo": usuario.sexo,
        "embarcacao_id": usuario.embarcacao_id,
    }


def embarcacao_dict(embarcacao):
    return {
        "id": embarcacao.id,
        "nome": embarcacao.nome,
        "tipo": embarcacao.tipo,
        "capacidade": embarcacao.capacidade,
        "status": embarcacao.status,
    }


def viagem_dict(viagem):
    peso_total = sum((encomenda.peso or 0) for encomenda in viagem.encomendas)

    return {
        "id": viagem.id,
        "nome": viagem.nome,
        "origem": viagem.origem,
        "destino": viagem.destino,
        "origem_coords": [viagem.origem_lat, viagem.origem_lon] if viagem.origem_lat is not None and viagem.origem_lon is not None else None,
        "destino_coords": [viagem.destino_lat, viagem.destino_lon] if viagem.destino_lat is not None and viagem.destino_lon is not None else None,
        "tipo_carga": viagem.tipo_carga,
        "peso_total": peso_total,
        "status": viagem.status,
        "data_partida": iso(viagem.data_partida),
        "data_chegada": iso(viagem.data_chegada),
        "eta": iso(viagem.eta),
        "duracao_prevista_minutos": viagem.duracao_prevista_minutos,
        "usuario_id": viagem.usuario_id,
        "barqueiro_id": viagem.usuario_id,
        "embarcacao_id": viagem.embarcacao_id,
    }


def encomenda_dict(encomenda, mostrar_peso=True):
    data = {
        "id": encomenda.id,
        "descricao": encomenda.descricao,
        "origem": encomenda.origem,
        "destino": encomenda.destino,
        "status": encomenda.status,
        "eta": iso(encomenda.eta),
        "viagem_id": encomenda.viagem_id,
        "cliente_id": encomenda.cliente_id,
    }

    if encomenda.viagem:
        data["origem_coords"] = (
            [encomenda.viagem.origem_lat, encomenda.viagem.origem_lon]
            if encomenda.viagem.origem_lat is not None and encomenda.viagem.origem_lon is not None
            else None
        )
        data["destino_coords"] = (
            [encomenda.viagem.destino_lat, encomenda.viagem.destino_lon]
            if encomenda.viagem.destino_lat is not None and encomenda.viagem.destino_lon is not None
            else None
        )

    if mostrar_peso:
        data["peso"] = encomenda.peso

    return data


def alerta_dict(alerta):
    return {
        "id": alerta.id,
        "viagem_id": alerta.viagem_id,
        "tipo": alerta.tipo,
        "mensagem": alerta.mensagem,
        "descricao": alerta.descricao,
        "origem": alerta.origem,
        "data_criacao": iso(alerta.data_criacao),
        "resolvido": alerta.resolvido,
    }


def evento_dict(evento):
    return {
        "id": evento.id,
        "viagem_id": evento.viagem_id,
        "latitude": evento.latitude,
        "longitude": evento.longitude,
        "lat": evento.latitude,
        "lon": evento.longitude,
        "velocidade": evento.velocidade,
        "sinal": evento.sinal,
        "tipo": evento.tipo,
        "origem": evento.origem,
        "capturado_em": iso(evento.capturado_em),
        "recebido_em": iso(evento.recebido_em),
    }
