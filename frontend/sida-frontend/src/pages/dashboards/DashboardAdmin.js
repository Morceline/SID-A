import React, { useEffect, useState } from "react";
import { FaBell, FaBox, FaEdit, FaShip, FaTrash, FaUsers, FaWater, FaCheck, FaTimes } from "react-icons/fa";
import { Link } from "react-router-dom";
import Header from "../../components/layout/Header";
import StatusBadge from "../../components/dashboard/StatusBadge";
import api from "../../services/api";
import { endpoints, errorMessage, getList } from "../../services/sidaApi";

const sections = [
  { id: "alertas", title: "Alertas", icon: FaBell, paths: endpoints.alertas, empty: "Nenhum alerta ativo no momento." },
  { id: "viagens", title: "Viagens", icon: FaWater, paths: endpoints.viagens, empty: "Nenhuma viagem cadastrada." },
  { id: "encomendas", title: "Encomendas", icon: FaBox, paths: endpoints.encomendas, empty: "Nenhuma encomenda cadastrada." },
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

// Campos editáveis por tipo
const sectionFields = {
  usuarios: [
    { key: "role", label: "Função", type: "select", options: ["admin", "barqueiro", "cliente", "varejista", "usuarioBase"] },
  ],
  viagens: [
    { key: "nome", label: "Nome", type: "text" },
    { key: "origem", label: "Origem", type: "text" },
    { key: "destino", label: "Destino", type: "text" },
    { key: "status", label: "Status", type: "select", options: ["programada", "em_andamento", "concluida", "cancelada"] },
  ],
  encomendas: [
    { key: "origem", label: "Origem", type: "text" },
    { key: "destino", label: "Destino", type: "text" },
    { key: "descricao", label: "Descrição", type: "text" },
    { key: "status", label: "Status", type: "select", options: ["pendente", "em_transporte", "entregue", "cancelada"] },
  ],
  embarcacoes: [
    { key: "nome", label: "Nome", type: "text" },
    { key: "tipo", label: "Tipo", type: "text" },
    { key: "capacidade", label: "Capacidade", type: "number" },
  ],
  alertas: [
    { key: "tipo", label: "Tipo", type: "select", options: ["atraso", "desvio de rota", "pausa", "manutenção", "sistema"] },
    { key: "mensagem", label: "Mensagem", type: "textarea" },
  ],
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
  const [editingId, setEditingId] = useState(null); // Track which card is being edited
  const [editFormData, setEditFormData] = useState({});

  const getEndpointPath = (sectionId) => {
    switch (sectionId) {
      case "viagens": return "/viagens";
      case "encomendas": return "/encomendas";
      case "usuarios": return "/usuarios";
      case "embarcacoes": return "/embarcacoes";
      case "alertas": return "/alertas";
      default: return "";
    }
  };

  const handleDelete = async (sectionId, itemId) => {
    if (!window.confirm("Tem certeza que deseja excluir este item?")) return;

    try {
      const path = `${getEndpointPath(sectionId)}/${itemId}`;
      console.log("DELETE path:", path, "sectionId:", sectionId, "itemId:", itemId);
      await api.delete(path);
      // Remove item da lista local
      setData((prev) => ({
        ...prev,
        [sectionId]: prev[sectionId].filter((item) => item.id !== itemId),
      }));
    } catch (error) {
      console.error("Delete error:", error);
      alert("Não foi possível excluir o item. Verifique se o endpoint existe.");
    }
  };

  const handleEdit = (sectionId, item) => {
    // Inicia modo inline de edição
    const fields = sectionFields[sectionId] || [];
    const initial = {};
    fields.forEach((f) => {
      initial[f.key] = item[f.key] || "";
    });
    setEditingId(`${sectionId}-${item.id}`);
    setEditFormData(initial);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData({});
  };

  const handleSaveEditInline = async (sectionId, itemId) => {
    try {
      const path = `${getEndpointPath(sectionId)}/${itemId}`;
      await api.put(path, editFormData);
      // Atualiza os dados localmente
      setData((prev) => ({
        ...prev,
        [sectionId]: prev[sectionId].map((i) => (i.id === itemId ? { ...i, ...editFormData } : i)),
      }));
      setEditingId(null);
      setEditFormData({});
    } catch (error) {
      alert("Não foi possível salvar as alterações.");
    }
  };

  const handleFieldChange = (key, value) => {
    setEditFormData((prev) => ({ ...prev, [key]: value }));
  };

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
                        {items.map((item) => {
                          const isEditing = editingId === `${section.id}-${item.id}`;
                          const fields = sectionFields[section.id] || [];

                          return (
                            <article key={item.id || JSON.stringify(item)} className={`dashboard-card ${isEditing ? "dashboard-card--editing" : ""}`}>
                              {isEditing ? (
                                // Modo de edição inline
                                <div className="dashboard-card__edit">
                                  {fields.map((field) => (
                                    <div key={field.key} className="dashboard-card__field">
                                      <label className="dashboard-card__field-label">{field.label}</label>
                                      {field.type === "select" ? (
                                        <select
                                          className="dashboard-card__field-input"
                                          value={editFormData[field.key] || ""}
                                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                        >
                                          <option value="">Selecione...</option>
                                          {field.options.map((opt) => (
                                            <option key={opt} value={opt}>{opt}</option>
                                          ))}
                                        </select>
                                      ) : field.type === "textarea" ? (
                                        <textarea
                                          className="dashboard-card__field-input"
                                          value={editFormData[field.key] || ""}
                                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                          rows={2}
                                        />
                                      ) : (
                                        <input
                                          type={field.type}
                                          className="dashboard-card__field-input"
                                          value={editFormData[field.key] || ""}
                                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                        />
                                      )}
                                    </div>
                                  ))}
                                  <div className="dashboard-card__edit-actions">
                                    <button
                                      type="button"
                                      className="icon-button icon-button--success"
                                      onClick={() => handleSaveEditInline(section.id, item.id)}
                                      title="Salvar"
                                    >
                                      <FaCheck />
                                    </button>
                                    <button
                                      type="button"
                                      className="icon-button"
                                      onClick={handleCancelEdit}
                                      title="Cancelar"
                                    >
                                      <FaTimes />
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                // Modo de visualização
                                <>
                                  <div className="dashboard-card__header">
                                    <div className="dashboard-card__header-left">
                                      <div className="dashboard-card__title">{getItemTitle(item, section.id)}</div>
                                      {item.status && <StatusBadge status={item.status} />}
                                    </div>
                                    <div className="dashboard-card__actions">
                                      <button
                                        type="button"
                                        className="icon-button"
                                        onClick={() => handleEdit(section.id, item)}
                                        title="Editar"
                                      >
                                        <FaEdit />
                                      </button>
                                      <button
                                        type="button"
                                        className="icon-button icon-button--danger"
                                        onClick={() => handleDelete(section.id, item.id)}
                                        title="Excluir"
                                      >
                                        <FaTrash />
                                      </button>
                                    </div>
                                  </div>
                                  <div className="dashboard-card__meta">{getItemMeta(item, section.id)}</div>
                                </>
                              )}
                            </article>
                          );
                        })}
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
