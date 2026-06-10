import React, { useEffect, useState } from "react";
import { FaBell, FaShip, FaUsers, FaWater } from "react-icons/fa";
import { Link } from "react-router-dom";
import Header from "../../components/layout/Header";
import StatusBadge from "../../components/dashboard/StatusBadge";
import { endpoints, errorMessage, getList } from "../../services/sidaApi";

const sections = [
  { id: "alertas", title: "Alertas", icon: FaBell, paths: endpoints.alertas, empty: "Nenhum alerta ativo no momento." },
  { id: "viagens", title: "Viagens", icon: FaWater, paths: endpoints.viagens, empty: "Nenhuma viagem cadastrada." },
  { id: "usuarios", title: "Usuários", icon: FaUsers, paths: endpoints.usuarios, empty: "Nenhum usuário cadastrado." },
  { id: "embarcacoes", title: "Embarcações", icon: FaShip, paths: endpoints.embarcacoes, empty: "Nenhuma embarcação cadastrada." },

];

const getItemTitle = (item, sectionId) => {
  if (sectionId === "alertas") return item.tipo || item.titulo || `Alerta #${item.id}`;
  if (sectionId === "usuarios") return item.nome || item.email || `Usuário #${item.id}`;
  if (sectionId === "embarcacoes") return item.nome || `Embarcação #${item.id}`;
  if (sectionId === "encomendas") return item.descricao || `Encomenda #${item.id}`;
  return item.nome || `${item.origem || "Origem"} → ${item.destino || "Destino"}`;
};

const getItemMeta = (item, sectionId) => {
  if (sectionId === "usuarios") return item.email || item.role || "Sem detalhes";
  if (sectionId === "alertas") return item.mensagem || item.descricao || "Sem mensagem";
  if (sectionId === "embarcacoes") return `${item.tipo || "Tipo não informado"} · ${item.capacidade || 0} capacidade`;
  if (sectionId === "encomendas") return `${item.origem || "-"} → ${item.destino || "-"} · ETA ${item.eta || item.ETA || "pendente"}`;
  return `${item.data_partida || "Partida pendente"} · ${item.data_chegada || "Chegada pendente"}`;
};

function DashboardAdmin() {
  const [openSections, setOpenSections] = useState({
    alertas: true,
    viagens: true,
    usuarios: false,
    embarcacoes: false,
    encomendas: false,
  });
  const [data, setData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const nextData = {};
      const nextErrors = {};

      await Promise.all(
        sections.map(async (section) => {
          try {
            nextData[section.id] = await getList(section.paths);
          } catch (requestError) {
            nextData[section.id] = [];
            nextErrors[section.id] = errorMessage(requestError, `Endpoint de ${section.title.toLowerCase()} indisponível.`);
          }
        })
      );

      if (mounted) {
        setData(nextData);
        setErrors(nextErrors);
        setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, []);

  const toggleSection = (section) => {
    setOpenSections((current) => ({ ...current, [section]: !current[section] }));
  };

  return (
<div className="dashboard-shell">
      <Header />

      <main className="dashboard-content">
        <div className="dashboard-stack">
          <section className="dashboard-panel">
            <div className="dashboard-panel__header">
              <div>
                <div className="dashboard-panel__title">Dashboard Admin</div>
                <p className="dashboard-helper-text">Gerencie usuários, viagens, embarcações, encomendas e alertas.</p>
              </div>
              <Link to="/criar-registro" className="dashboard-action-btn">
                + Criar
              </Link>
            </div>
            <div className="dashboard-panel__body">
              <div className="dashboard-preview-row">
                <Link to="/dashboard?perfil=barqueiro" className="dashboard-preview-link">Prévia Barqueiro</Link>
                <Link to="/dashboard?perfil=cliente" className="dashboard-preview-link">Prévia Cliente</Link>
                <Link to="/dashboard?perfil=base" className="dashboard-preview-link">Prévia Base</Link>
              </div>
            </div>
          </section>

          {sections.map((section) => {
            const Icon = section.icon;
            const items = data[section.id] || [];
            const open = openSections[section.id];

            return (
              <section key={section.id} className="dashboard-section">
                <div className="dashboard-section__header">
                  <div className="dashboard-section__header-left">
                    <span className="dashboard-icon-btn">
                      <Icon />
                    </span>
                    <div className="dashboard-section__title">
                      {section.title}
                      <span className="dashboard-count">{items.length}</span>
                    </div>
                  </div>

                  <button type="button" className="dashboard-chevron-btn" onClick={() => toggleSection(section.id)}>
                    {open ? "⌃" : "⌄"}
                  </button>
                </div>

                {open && (
                  <div className="dashboard-section__body">
                    {loading && <p className="message">Carregando {section.title.toLowerCase()}...</p>}
                    {errors[section.id] && <p className="message message--error">{errors[section.id]}</p>}
                    {!loading && !errors[section.id] && items.length === 0 && <div className="dashboard-empty-alert">{section.empty}</div>}

                    {items.length > 0 && (
                      <div className="dashboard-grid">
                        {items.map((item) => (
                          <article key={item.id || JSON.stringify(item)} className="dashboard-card">
                            <div className="dashboard-card__header">
                              <div className="dashboard-card__title">{getItemTitle(item, section.id)}</div>
                              {item.status && <StatusBadge status={item.status} />}
                            </div>
                            <div className="dashboard-card__meta">{getItemMeta(item, section.id)}</div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default DashboardAdmin;
