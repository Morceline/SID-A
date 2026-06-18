import React, { useEffect, useMemo, useState } from "react";
import { FaClock, FaPause, FaRoute, FaBell } from "react-icons/fa";
import Header from "../../components/layout/Header";
import Mapa from "../../components/mapa/Mapa";
import StatusBadge from "../../components/dashboard/StatusBadge";
import { endpoints, errorMessage, getList, postToFirstAvailable } from "../../services/sidaApi";

const alertOptions = [
  {
    tipo: "desvio de rota",
    title: "Desvio de Rota",
    icon: FaRoute,
    mensagemPadrao: "Registrar alteração no percurso",
    descricaoPadrao: "",
  },
  {
    tipo: "atraso",
    title: "Alerta de Atraso",
    icon: FaClock,
    mensagemPadrao: "Notificar atraso na entrega",
    descricaoPadrao: "",
  },
  {
    tipo: "pausa",
    title: "Pausar Viagem",
    icon: FaPause,
    mensagemPadrao: "Parada temporária ou manutenção",
    descricaoPadrao: "",
  },
  {
    tipo: "outros",
    title: "Outro Alerta",
    icon: FaBell,
    mensagemPadrao: "Registrar outra ocorrencia",
    descricaoPadrao: "",
  },
];

const groupLabels = {
  em_andamento: "Em andamento",
  programadas: "Programadas",
  concluidas: "Concluídas",
};

const normalizeStatus = (status) => String(status || "").toLowerCase().replace(/\s+/g, "_");

const getCoords = (value) => {
  if (Array.isArray(value) && value.length === 2) return value.map(Number);
  return null;
};

function DashboardBarqueiro() {
  const [showAlertas, setShowAlertas] = useState(true);
  const [showViagens, setShowViagens] = useState(true);
  const [viagens, setViagens] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const [outrosOpen, setOutrosOpen] = useState(false);
  const [outrosDescricao, setOutrosDescricao] = useState("");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const [loadedViagens, loadedAlertas] = await Promise.all([
          getList(endpoints.minhasViagens),
          getList(endpoints.alertas),
        ]);

        if (mounted) {
          setViagens(loadedViagens);
          setAlertas(loadedAlertas);
        }
      } catch (requestError) {
        if (mounted) setError(errorMessage(requestError, "Não foi possível carregar dados do barqueiro."));
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, []);

  const groupedViagens = useMemo(() => {
    return viagens.reduce(
      (acc, viagem) => {
        const statusKey = normalizeStatus(viagem.status);

        if (statusKey.includes("conclu")) acc.concluidas.push(viagem);
        else if (statusKey.includes("program")) acc.programadas.push(viagem);
        else acc.em_andamento.push(viagem);

        return acc;
      },
      { em_andamento: [], programadas: [], concluidas: [] }
    );
  }, [viagens]);

  const handleAlert = async (tipo) => {
    setStatus("");
    setError("");

    const viagemAtual =
      viagens.find((viagem) => normalizeStatus(viagem.status).includes("andamento")) || viagens[0];

    const option = alertOptions.find((o) => o.tipo === tipo);

    try {
      const mappedTipo = tipo === "outros" ? "sistema" : tipo;

      const payload = {
        tipo: mappedTipo,
        viagem_id: viagemAtual?.id,
        mensagem:
          tipo === "outros"
            ? outrosDescricao
              ? "Registrar outra ocorrencia"
              : option?.mensagemPadrao || "Registrar outra ocorrencia"
            : option?.mensagemPadrao || `Alerta de ${tipo}`,
        descricao: tipo === "outros" ? outrosDescricao || undefined : undefined,
      };

      const created = await postToFirstAvailable(["/alertas"], payload);

      setAlertas((current) => [created || payload, ...current]);
      setStatus("Alerta registrado com sucesso.");
    } catch (requestError) {
      setError(errorMessage(requestError, "Não foi possível registrar o alerta."));
    }
  };

  const renderOutrosBox = () => (
    <div className="outros-expand" style={{ marginTop: 14 }}>
      <label>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Descrição do alerta (Outros)</div>
        <input
          className="input-base"
          value={outrosDescricao}
          onChange={(e) => setOutrosDescricao(e.target.value)}
          placeholder="Escreva aqui a descrição do alerta..."
        />
      </label>

      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            handleAlert("outros");
            setOutrosOpen(false);
          }}
        >
          Enviar
        </button>
        <button type="button" className="btn-secondary" onClick={() => setOutrosOpen(false)}>
          Cancelar
        </button>
      </div>
    </div>
  );

  return (
<div className="dashboard-shell">
      <Header />

      <main className="dashboard-content">
        <div className="dashboard-stack">
          <section className="dashboard-panel">
            <div className="dashboard-panel__header">
              <div className="dashboard-panel__title">Alertas</div>
              <button
                type="button"
                className="dashboard-chevron-btn"
                onClick={() => setShowAlertas((current) => !current)}
              >
                {showAlertas ? "⌃" : "⌄"}
              </button>
            </div>

            {showAlertas && (
              <div className="dashboard-panel__body">
                <p className="dashboard-helper-text">
                  Registrar alerta manualmente. O sistema também detectará eventos automaticamente.
                </p>

                {status && <p className="message message--success">{status}</p>}
                {error && <p className="message message--error">{error}</p>}

                <div className="alert-options-grid">
                  {alertOptions.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.tipo}
                        type="button"
                        className="alert-option-card"
                        onClick={() => {
                          if (item.tipo === "outros") {
                            setOutrosOpen((v) => !v);
                            return;
                          }
                          handleAlert(item.tipo);
                        }}
                      >
                        <span className={
                          item.tipo === "desvio de rota"
                            ? "alert-option-card__icon icon-desvio"
                            : item.tipo === "atraso"
                              ? "alert-option-card__icon icon-atraso"
                              : item.tipo === "pausa"
                                ? "alert-option-card__icon icon-pausa"
                                : "alert-option-card__icon icon-outros"
                        }>
                          <Icon />
                        </span>
                        <span className="alert-option-card__content">
                          <strong>{item.title}</strong>
                          <span>
                            {item.tipo === "desvio de rota"
                              ? "Registrar alteração no percurso"
                              : item.tipo === "atraso"
                                ? "Notificar atraso na entrega"
                                : item.tipo === "pausa"
                                  ? "Parada temporária ou manutenção"
                                  : "Registrar outra ocorrencia"}
                          </span>

                        </span>
                      </button>
                    );
                  })}
                </div>

                {outrosOpen && renderOutrosBox()}

                {alertas.length === 0 ? (

                  <div className="alert-inline-success">Nenhum alerta registrado.</div>
                ) : (
                  <div className="dashboard-alert-list">
                    {alertas.map((alerta, index) => (
                      <article key={alerta.id || index} className="dashboard-card">
                        <div className="dashboard-card__title">{alerta.tipo || "Alerta"}</div>
                        <div className="dashboard-card__meta">
                          {alerta.mensagem || alerta.descricao || "Sem mensagem."}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section__header">
              <div className="dashboard-section__title">
                Minhas viagens
                <span className="dashboard-count">{viagens.length}</span>
              </div>
              <button
                type="button"
                className="dashboard-chevron-btn"
                onClick={() => setShowViagens((current) => !current)}
              >
                {showViagens ? "⌃" : "⌄"}
              </button>
            </div>

            {showViagens && (
              <div className="dashboard-section__body">
                {loading && <p className="message">Carregando viagens...</p>}
                {!loading && viagens.length === 0 && (
                  <div className="dashboard-empty-alert">
                    Nenhuma embarcação ou viagem vinculada. Aguarde a configuração realizada pelo administrador.
                  </div>
                )}

                {Object.entries(groupedViagens).map(([group, items]) => (
                  <div key={group} className="section-stack">
                    <h3 className="dashboard-section__title">{groupLabels[group]}</h3>
                    {items.length === 0 ? (
                      <div className="dashboard-empty-alert">Nenhuma viagem nesta categoria.</div>
                    ) : (
                      <div className="dashboard-grid">
                        {items.map((viagem) => {
                          const origemCoords = getCoords(viagem.origem_coords || viagem.origemCoordenadas);
                          const destinoCoords = getCoords(viagem.destino_coords || viagem.destinoCoordenadas);

                          return (
                            <article key={viagem.id} className="dashboard-card">
                              <div className="dashboard-card__header">
                                <div className="dashboard-card__title">
                                  {viagem.origem || "Origem"} → {viagem.destino || "Destino"}
                                </div>
                                {viagem.status && <StatusBadge status={viagem.status} />}
                              </div>
                              <div className="dashboard-card__meta">
                                <span>
                                  Partida: {viagem.data_partida ? new Date(viagem.data_partida).toLocaleString() : "pendente"}
                                </span>
                                <span>
                                  Chegada: {viagem.data_chegada ? new Date(viagem.data_chegada).toLocaleString() : "pendente"}
                                </span>
                                <span>Tipo de carga: {viagem.tipo_carga || viagem.carga_tipo || "não informado"}</span>
                                <span>Peso total: {viagem.peso_total ?? viagem.peso_total_kg ?? "não informado"}</span>
                              </div>
                              {(origemCoords || destinoCoords) && (
                                <div className="dashboard-map">
                                  <Mapa origem={origemCoords} destino={destinoCoords} />
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default DashboardBarqueiro;

