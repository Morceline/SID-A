from sqlalchemy import text


def ensure_development_schema(engine):
    # “Guarda” de schema pra desenvolvimento.
    # Em vez de quebrar quando uma coluna nova aparece, tenta ajustar o banco
    # com ALTER TABLE ... IF NOT EXISTS.
    
    statements = [
        "ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS embarcacao_id INTEGER REFERENCES embarcacoes(id)",
        "ALTER TABLE usuarios ALTER COLUMN role SET DEFAULT 'usuarioBase'",
        "ALTER TABLE viagens ADD COLUMN IF NOT EXISTS origem_lat DOUBLE PRECISION",
        "ALTER TABLE viagens ADD COLUMN IF NOT EXISTS origem_lon DOUBLE PRECISION",
        "ALTER TABLE viagens ADD COLUMN IF NOT EXISTS destino_lat DOUBLE PRECISION",
        "ALTER TABLE viagens ADD COLUMN IF NOT EXISTS destino_lon DOUBLE PRECISION",
        "ALTER TABLE viagens ADD COLUMN IF NOT EXISTS tipo_carga VARCHAR",
        "ALTER TABLE viagens ADD COLUMN IF NOT EXISTS duracao_prevista_minutos INTEGER DEFAULT 720",
        "ALTER TABLE viagens ADD COLUMN IF NOT EXISTS eta TIMESTAMP",
        "ALTER TABLE encomendas ADD COLUMN IF NOT EXISTS peso DOUBLE PRECISION DEFAULT 0",
        "ALTER TABLE encomendas ADD COLUMN IF NOT EXISTS eta TIMESTAMP",
        "ALTER TABLE encomendas ADD COLUMN IF NOT EXISTS cliente_id INTEGER REFERENCES usuarios(id)",
        "ALTER TABLE eventos ADD COLUMN IF NOT EXISTS velocidade DOUBLE PRECISION",
        "ALTER TABLE eventos ADD COLUMN IF NOT EXISTS sinal BOOLEAN DEFAULT TRUE",
        "ALTER TABLE eventos ADD COLUMN IF NOT EXISTS origem VARCHAR DEFAULT 'simulador'",
        "ALTER TABLE eventos ADD COLUMN IF NOT EXISTS capturado_em TIMESTAMP",
        "ALTER TABLE eventos ADD COLUMN IF NOT EXISTS recebido_em TIMESTAMP",
        "ALTER TABLE ocorrencias ADD COLUMN IF NOT EXISTS viagem_id INTEGER REFERENCES viagens(id)",
        "ALTER TABLE ocorrencias ADD COLUMN IF NOT EXISTS mensagem VARCHAR",
        "ALTER TABLE ocorrencias ADD COLUMN IF NOT EXISTS origem VARCHAR DEFAULT 'manual'",
        "ALTER TABLE ocorrencias ADD COLUMN IF NOT EXISTS data_criacao TIMESTAMP",
        "ALTER TABLE ocorrencias ADD COLUMN IF NOT EXISTS resolvido BOOLEAN DEFAULT FALSE",
        "CREATE TABLE IF NOT EXISTS barqueiro_embarcacoes (id SERIAL PRIMARY KEY, barqueiro_id INTEGER NOT NULL REFERENCES usuarios(id), embarcacao_id INTEGER NOT NULL REFERENCES embarcacoes(id), UNIQUE (barqueiro_id, embarcacao_id))",
        "UPDATE ocorrencias SET mensagem = COALESCE(mensagem, descricao, tipo) WHERE mensagem IS NULL",

        "UPDATE ocorrencias SET data_criacao = NOW() WHERE data_criacao IS NULL",
        "UPDATE eventos SET capturado_em = NOW() WHERE capturado_em IS NULL",
        "UPDATE eventos SET recebido_em = NOW() WHERE recebido_em IS NULL",
        "UPDATE viagens SET duracao_prevista_minutos = 720 WHERE duracao_prevista_minutos IS NULL",
        "UPDATE viagens SET eta = data_partida + (duracao_prevista_minutos || ' minutes')::interval WHERE eta IS NULL AND data_partida IS NOT NULL",
    ]

    with engine.begin() as connection:
        for statement in statements:
            connection.execute(text(statement))
