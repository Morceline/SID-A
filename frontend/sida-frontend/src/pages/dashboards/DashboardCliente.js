import React, { useEffect, useState } from "react";
import Header from "../../components/layout/Header";
import StatusBadge from "../../components/dashboard/StatusBadge";
import Mapa from "../../components/mapa/Mapa";
import { endpoints, errorMessage, getList } from "../../services/sidaApi";

const getCoords = (value) => {
  // Aceita [lat, lon], {lat, lon} ou string "lat,lon".
  if (Array.isArray(value) && value.length === 2) return value.map(Number);
  if (value && typeof value === "object" && value.lat != null && value.lon != null) {
    const lat = Number(value.lat);
    const lon = Number(value.lon);
    return Number.isFinite(lat) && Number.isFinite(lon) ? [lat, lon] : null;
  }
  if (typeof value === "string") {
    const parts = value.split(",").map((p) => Number(p.trim()));
    if (parts.length === 2 && parts.every((n) => Number.isFinite(n))) return parts;
  }
  return null;
};

function DashboardCliente() {
  const [showEncomendas, setShowEncomendas] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [mostrarDesvios, setMostrarDesvios] = useState({});
  const [eventos, setEventos] = useState({});
  const [encomendas, setEncomendas] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEventos = async (viagemId) => {
    if (eventos[viagemId]) return eventos[viagemId];
    try {
      // Backend usa /historico para retornar eventos de telemetria.
      // Mantemos fallback para caso exista /eventos em alguma versão.
      let data;
      try {
        data = await getList(`/viagens/${viagemId}/eventos`);
      } catch (e) {
        data = await getList(`/viagens/${viagemId}/historico`);
      }
      setEventos((prev) => ({ ...prev, [viagemId]: data }));
      return data;
    } catch {
      return [];
    }
  };

  const toggleDesvios = async (encomenda) => {
    const newState = !mostrarDesvios[encomenda.id];
    setMostrarDesvios((prev) => ({ ...prev, [encomenda.id]: newState }));
    if (newState && encomenda.viagem_id) {
      loadEventos(encomenda.viagem_id);
    }
  };

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const [loadedEncomendas, loadedAlertas] = await Promise.all([
          getList(endpoints.minhasEncomendas),
          getList(endpoints.meusAlertas),
        ]);

        if (mounted) {
          setEncomendas(loadedEncomendas);
          setAlertas(loadedAlertas);
        }
      } catch (requestError) {
        if (mounted) setError(errorMessage(requestError, "Não foi possível carregar suas encomendas."));
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, []);

  return (
<div className="dashboard-shell">
      <Header />

      <main className="dashboard-content">
        <div className="dashboard-stack">
          <section className="dashboard-panel">
            <div className="dashboard-panel__header">
              <div className="dashboard-panel__title">Alertas</div>
            </div>

            <div className="dashboard-panel__body">
              {error && <p className="message message--error">{error}</p>}
              {alertas.length === 0 ? (
                <div className="dashboard-empty-alert">Nenhum alerta disponível no momento.</div>
              ) : (
                <div className="dashboard-alert-list">
                  {alertas.map((alerta, index) => (
                    <article key={alerta.id || index} className="dashboard-card">
                      <div className="dashboard-card__title">{alerta.tipo || "Alerta"}</div>
                      <div className="dashboard-card__meta">{alerta.mensagem || alerta.descricao || "Sem mensagem."}</div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section__header">
              <div className="dashboard-section__title">
                Minhas encomendas
                <span className="dashboard-count">{encomendas.length}</span>
              </div>

              <button type="button" className="dashboard-chevron-btn" onClick={() => setShowEncomendas((current) => !current)}>
                {showEncomendas ? "⌃" : "⌄"}
              </button>
            </div>

            {showEncomendas && (
              <div className="dashboard-section__body">
                {loading && <p className="message">Carregando encomendas...</p>}
                {!loading && encomendas.length === 0 && (
                  <div className="dashboard-empty-alert">
                    Nenhuma encomenda vinculada. Aguarde o administrador realizar a associação da encomenda à sua conta.
                  </div>
                )}

                {encomendas.length > 0 && (
                  <div className="dashboard-grid">
                    {encomendas.map((encomenda) => {
                      const origemCoords = getCoords(encomenda.origem_coords || encomenda.origemCoordenadas);
                      const destinoCoords = getCoords(encomenda.destino_coords || encomenda.destinoCoordenadas);
                      const expanded = expandedId === encomenda.id;

                      return (
                        <article key={encomenda.id} className="dashboard-card">
                          <button type="button" className="dashboard-card__header" onClick={() => setExpandedId(expanded ? null : encomenda.id)}>
                            <div className="dashboard-card__title">Encomenda #{encomenda.id}</div>
                            {encomenda.status && <StatusBadge status={encomenda.status} />}
                          </button>

                          <div className="dashboard-card__meta">
                            <span>ETA: {encomenda.eta || encomenda.ETA || "pendente"}</span>
                          </div>

                          {expanded && (
                            <div className="section-stack">
                              <div className="dashboard-card__meta">
                                <span>Origem: {encomenda.origem || "não informada"}</span>
                                <span>Destino: {encomenda.destino || "não informado"}</span>
                                <span>Detalhes da carga: {encomenda.descricao || "não informados"}</span>
                              </div>

                              {(origemCoords || destinoCoords) && (
                                <div className="dashboard-map">
                                  {encomenda.viagem_id && (
                                    <button
                                      type="button"
                                      className="dashboard-action-btn"
                                      style={{ marginBottom: "8px" }}
                                      onClick={() => toggleDesvios(encomenda)}
                                    >
                                      {mostrarDesvios[encomenda.id] ? "Ocultar desvios" : "Mostrar desvios"}
                                    </button>
                                  )}
                                  <Mapa
                                    origem={origemCoords}
                                    destino={destinoCoords}
                                    eventos={eventos[encomenda.viagem_id] || []}
                                    mostrarDesvios={mostrarDesvios[encomenda.id]}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default DashboardCliente;
