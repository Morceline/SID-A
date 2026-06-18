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

const formatDateTime = (value) => {
  if (!value) return null;
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    const pad = (n) => String(n).padStart(2, "0");
    const dd = pad(d.getDate());
    const mm = pad(d.getMonth() + 1);
    const yyyy = d.getFullYear();
    const hh = pad(d.getHours());
    const min = pad(d.getMinutes());

    // Separado por "•" para não ficar visualmente "juntado".
    return `${dd}/${mm}/${yyyy} • ${hh}:${min}`;
  } catch {
    return String(value);
  }
};

const getItemMeta = (item, sectionId) => {
  if (sectionId === "usuarios") {
    const email = item.email || "Sem email";
    return email;
  }
  if (sectionId === "alertas") return item.mensagem || item.descricao || "Sem mensagem";
  if (sectionId === "embarcacoes") return `${item.tipo || "Tipo não informado"} · ${item.capacidade || 0} capacidade`;
  if (sectionId === "encomendas") {
    const etaRaw = item.eta || item.ETA || null;
    const etaFormatted = etaRaw ? formatDateTime(etaRaw) : null;
    const etaText = etaFormatted || "pendente";
    return `${item.origem || "-"} → ${item.destino || "-"} · ETA ${etaText}`;
  }

  const partida = formatDateTime(item.data_partida);
  const chegada = formatDateTime(item.data_chegada);
  return `${partida || "Partida pendente"} · ${chegada || "Chegada pendente"}`;
};

// Campos editáveis por tipo
const sectionFields = {
  usuarios: [
    { key: "role", label: "Função", type: "select", options: ["admin", "barqueiro", "cliente", "varejista", "usuarioBase"] },
    // Campos de vínculo (editáveis no dashboard)
    { key: "encomenda_ids", label: "Encomendas", type: "multiselect" },
    // Regra nova: não editar vínculo barqueiro ↔ embarcação.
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
    { key: "status", label: "Status", type: "select", options: ["pendente", "em_transporte", "entregue"] },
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

  // Cache/estado para “detalhes do vínculo” no card de usuários
  const [vinculoExpanded, setVinculoExpanded] = useState({});
  const [vinculoLoading, setVinculoLoading] = useState({});
  const [vinculoErrors, setVinculoErrors] = useState({});
  const [vinculos, setVinculos] = useState({});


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

    // Usa o role real do item para decidir quais vínculos renderizar
    const role = String(item?.role || item?.tipo || "").toLowerCase();

  // IMPORTANTE: garante que os arrays existam para o multiselect (evita não atualizar / não renderizar seleção)
    // - cliente/varejista → encomenda_ids
    // - barqueiro ↔ embarcação não é mais editável neste dashboard
    // - outros → desvincular tudo



    fields.forEach((f) => {
      if (f.key === "role") {
        initial[f.key] = item[f.key] ?? "";
        return;
      }

      if (role === "cliente" || role === "varejista") {
        if (f.key === "encomenda_ids") {
          // Suporta payload novo (encomenda_ids: array) e legado (encomenda_id: single)
          if (Array.isArray(item?.encomenda_ids)) {
            initial[f.key] = item.encomenda_ids.map((x) => String(x));
          } else if (item?.encomenda_id != null) {
            initial[f.key] = [String(item.encomenda_id)];
          } else {
            initial[f.key] = [];
          }
        }
        // barqueiro não deve exibir/alterar embarcações
        if (f.key === "embarcacao_ids") initial[f.key] = [];
        return;
      }


      if (role === "barqueiro") {
        if (f.key === "embarcacao_ids") {
          // Suporta payload novo (embarcacao_ids: array) e legado (embarcacao_id: single)
          if (Array.isArray(item?.embarcacao_ids)) {
            initial[f.key] = item.embarcacao_ids.map((x) => String(x));
          } else if (item?.embarcacao_id != null) {
            initial[f.key] = [String(item.embarcacao_id)];
          } else {
            initial[f.key] = [];
          }
        }
        // cliente/varejista não deve exibir/alterar encomendas
        if (f.key === "encomenda_ids") initial[f.key] = [];
        return;
      }


      // admin/usuariobase/qualquer outro role: desvincular tudo
      if (f.key === "encomenda_ids") initial[f.key] = [];
      if (f.key === "embarcacao_ids") initial[f.key] = [];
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

      // Papel vem do form (role select no header). Se não estiver no form, usa o item.
      const roleForSave = String(editFormData?.role || "").toLowerCase();


      // BACKEND ESPERA: embarcacao_ids/encomenda_ids (listas) no PUT /usuarios/{id}
      // Convertendo para números (backend converte, mas isso evita falhas/strings soltas).
      const toIntList = (arr) => (Array.isArray(arr) ? arr.map((x) => Number(x)).filter((n) => Number.isFinite(n)) : []);

      const payload = {
        ...editFormData,
        // Apenas mande a lista correspondente ao papel.
        // Isso evita sobrescrever com [] quando o multiselect não está renderizando/retornando corretamente.
        ...(roleForSave === "barqueiro" ? { embarcacao_ids: toIntList(editFormData?.embarcacao_ids) } : {}),
        ...(roleForSave === "cliente" || roleForSave === "varejista"
          ? { encomenda_ids: toIntList(editFormData?.encomenda_ids) }
          : {}),
      };

      // Regra: não redirecionar a tela daqui.
      // O usuário que virou "usuarioBase" deve continuar aparecendo somente no CriarRegistro.
      // (A remoção visual aqui será feita filtrando o card de usuários no render.)


      // Se for admin/usuarioBase, desvincula tudo (já está por default acima).

      await api.put(path, payload);

      // Atualiza os dados localmente (sem recarregar endpoints inteiros)
      setData((prev) => ({
        ...prev,
        [sectionId]: prev[sectionId].map((i) => (i.id === itemId ? { ...i, ...payload } : i)),
      }));

      setEditingId(null);
      setEditFormData({});
    } catch (error) {
      console.error("Save edit error:", error);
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

  const roleOf = (usuario) => String(usuario?.role || usuario?.tipo || "").toLowerCase();

  const loadVinculosForUsuario = async (usuarioId, roleKey, usuario) => {
    // Cache por usuário
    if (vinculos[usuarioId]) return vinculos[usuarioId];

    setVinculoLoading((prev) => ({ ...prev, [usuarioId]: true }));
    setVinculoErrors((prev) => ({ ...prev, [usuarioId]: "" }));

    try {
      // Para cliente/varejista: precisamos buscar as encomendas vinculadas ao USUÁRIO (não ao admin logado)
      // Importante: no card de usuário, só deve aparecer o que já está vinculado; para adicionar,
      // o multiselect de "encomenda_ids" deve trabalhar com o universo do usuário (visível/selecionável).
      if (roleKey === "cliente" || roleKey === "varejista") {
        const todas = await getList(endpoints.encomendas);
        const vinculadas = (Array.isArray(todas) ? todas : []).filter((e) => e.cliente_id === usuarioId);

        setVinculos((prev) => ({
          ...prev,
          [usuarioId]: {
            tipo: roleKey,
            encomendas: vinculadas,
            embarcacao: null,
          },
        }));

        return vinculadas;
      }


      // Para barqueiro: embarcações vinculadas (N:N)
      if (roleKey === "barqueiro") {
        // O serializer já entrega embarcacao_ids (lista)
        const embarcacaoIds = Array.isArray(usuario?.embarcacao_ids)
          ? usuario.embarcacao_ids.map((x) => Number(x)).filter((n) => Number.isFinite(n))
          : [];

        // Fallback: caso exista payload legado embarcacao (objeto)
        const embarcacaoDireta = usuario?.embarcacao || null;
        const embarcacaoIdLegado = usuario?.embarcacao_id || usuario?.embarcacaoId || null;

        let idsFinal = embarcacaoIds;
        if ((!idsFinal || idsFinal.length === 0) && embarcacaoDireta?.id) {
          idsFinal = [Number(embarcacaoDireta.id)];
        } else if ((!idsFinal || idsFinal.length === 0) && embarcacaoIdLegado) {
          idsFinal = [Number(embarcacaoIdLegado)];
        }

        // Busca objetos detalhados para renderizar
        if (idsFinal.length > 0) {
          const allEmbarcacoes = await getList(endpoints.embarcacoes);
          const found = (Array.isArray(allEmbarcacoes) ? allEmbarcacoes : []).filter((e) => idsFinal.includes(e.id));

          setVinculos((prev) => ({
            ...prev,
            [usuarioId]: {
              tipo: roleKey,
              encomendas: null,
              embarcacoes: found,
            },
          }));
          return found;
        }

        setVinculos((prev) => ({
          ...prev,
          [usuarioId]: {
            tipo: roleKey,
            encomendas: null,
            embarcacoes: [],
          },
        }));
        return [];
      }

      // outros roles
      setVinculos((prev) => ({
        ...prev,
        [usuarioId]: {
          tipo: roleKey,
          encomendas: null,
          embarcacao: null,
        },
      }));

      return null;
    } catch (e) {
      setVinculoErrors((prev) => ({ ...prev, [usuarioId]: errorMessage(e, "Não foi possível carregar o vínculo desse usuário.") }));
      return null;
    } finally {
      setVinculoLoading((prev) => ({ ...prev, [usuarioId]: false }));
    }
  };

  const toggleVinculo = async (usuario) => {
    const usuarioId = usuario.id;
    const roleKey = roleOf(usuario);

    // Regra: esconder detalhes para admin, barqueiro e usuarioBase
    if (roleKey === "admin" || roleKey === "barqueiro" || roleKey === "usuarioBase") {
      setVinculoExpanded((prev) => ({ ...prev, [usuarioId]: false }));
      return;
    }

    const next = !vinculoExpanded[usuarioId];
    setVinculoExpanded((prev) => ({ ...prev, [usuarioId]: next }));

    if (next) {
      await loadVinculosForUsuario(usuarioId, roleKey, usuario);
    }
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
                      <span className="dashboard-count">{
                        section.id === "usuarios"
                          ? (Array.isArray(items)
                            ? items.filter((it) => {
                                const roleKey = String(it?.role || it?.tipo || "").toLowerCase();
                                return roleKey !== "usuarioBase" && roleKey !== "usuariobase";
                              }).length
                            : 0)
                          : items.length
                      }</span>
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
                        {!loading && !errors[section.id] &&
                          items.filter((item) => {
                            if (section.id !== "usuarios") return true;
                            const roleKey = String(item?.role || item?.tipo || "").toLowerCase();
                            return roleKey !== "usuarioBase" && roleKey !== "usuariobase";
                          }).length === 0 && <div className="dashboard-empty-alert">{section.empty}</div>}

                    {items.length > 0 && (
                      <div className="dashboard-grid">
                        {items
                          .filter((item) => {
                            // Não mostrar usuarioBase no dashboard do admin
                            const roleKey = String(item?.role || item?.tipo || "").toLowerCase();
                            return roleKey !== "usuarioBase" && roleKey !== "usuariobase";
                          })
                          .map((item) => {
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
                                      ) : field.type === "multiselect" ? (
                                        (() => {
                                          // role vem do card (select no header), mas em caso de não estar no form ainda
                                          // usamos o role original do usuário.
                                          const roleForEdit = String(editFormData?.role || item?.role || item?.tipo || "").toLowerCase();



                                          // Para a tipagem correta: mostrar apenas o multiselect correspondente
                                          if (roleForEdit === "cliente" || roleForEdit === "varejista") {
                                            if (field.key !== "encomenda_ids") return null;
                                          }
                                          if (roleForEdit === "barqueiro") {
                                            if (field.key !== "embarcacao_ids") return null;
                                          }
                                          if (roleForEdit !== "cliente" && roleForEdit !== "varejista" && roleForEdit !== "barqueiro") {
                                            return null;
                                          }

                                          return (
                                            <select
                                              className="dashboard-card__field-input"
                                              multiple
                                              value={Array.isArray(editFormData[field.key]) ? editFormData[field.key] : []}
                                              onChange={(e) => {
                                                const next = Array.from(e.target.selectedOptions).map((o) => o.value);
                                                handleFieldChange(field.key, next);
                                              }}
                                            >
                                              {field.key === "encomenda_ids" &&
                                                (() => {
                                                  const roleForEdit = String(editFormData?.role || item?.role || "").toLowerCase();
                                                  const usuarioIdStr = String(item?.id ?? "");

                                                  // Para cliente/varejista: permitir selecionar encomendas que ainda não estão vinculadas a NINGUÉM.
                                                  // Isso evita o problema de não conseguir atribuir quando só existe 1 vínculo no sistema.
                                                  if (roleForEdit === "cliente" || roleForEdit === "varejista") {
                                                    const todas = Array.isArray(data?.encomendas) ? data.encomendas : [];

                                                    // Fonte das já vinculadas: use o próprio card em edição.
                                                    // Isso garante que mesmo antes de abrir "Detalhes do vínculo"
                                                    // (vinculos[usuarioId] ainda vazio), as opções corretas apareçam.
                                                    const vinculadasAtuais = new Set(
                                                      (Array.isArray(item?.encomenda_ids)
                                                        ? item.encomenda_ids
                                                        : (Array.isArray(item?.encomendas) ? item.encomendas : [])
                                                      ).map((x) => String(x))
                                                    );


                                                    // Suporte legado (se vier só encomenda_id)
                                                    if (item?.encomenda_id != null) {
                                                      vinculadasAtuais.add(String(item.encomenda_id));
                                                    }

                                                    // Mantém as já vinculadas ao usuário do card e adiciona as não vinculadas
                                                    const options = todas.filter((opt) => {
                                                      if (!opt || opt.id == null) return false;

                                                      // se já está vinculada ao usuário que está sendo editado, deixa aparecer
                                                      if (vinculadasAtuais.has(String(opt.id))) return true;

                                                      // só permite adicionar se estiver sem vínculo (cliente_id == null)
                                                      if (opt.cliente_id == null) return true;

                                                      return false;
                                                    });

                                                    return options
                                                      .filter((opt) => String(opt?.id ?? "") !== "")
                                                      .map((opt) => (
                                                        <option key={opt.id} value={String(opt.id)}>
                                                          {opt.descricao || `Encomenda #${opt.id}`}
                                                        </option>
                                                      ));
                                                  }


                                                  // Outros papéis: mantém fallback para todas
                                                  return (Array.isArray(data?.encomendas) ? data.encomendas : [])
                                                    .filter((opt) => String(opt?.id ?? "") !== "")
                                                    .map((opt) => (
                                                      <option key={opt.id} value={String(opt.id)}>
                                                        {opt.descricao || `Encomenda #${opt.id}`}
                                                      </option>
                                                    ));
                                                })()}


                                              {field.key === "embarcacao_ids" &&
                                                (Array.isArray(data?.embarcacoes) ? data.embarcacoes : [])
                                                  .filter((opt) => String(opt?.id ?? "") !== "")
                                                  .map((opt) => (
                                                    <option key={opt.id} value={String(opt.id)}>
                                                      {opt.nome || `Embarcação #${opt.id}`}
                                                    </option>
                                                  ))}
                                            </select>
                                          );
                                        })()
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
                                  {section.id === "usuarios" ? (
                                    <>
                                      <div className="dashboard-card__header">
                                        <div className="dashboard-card__header-left" style={{ display: "flex", flexDirection: "column" }}>
                                          <div className="dashboard-card__title">{item.nome || item.username || `Usuário #${item.id}`}</div>
                                          <div className="dashboard-card__meta" style={{ marginTop: 6 }}>
                                            {item.email || "Sem email"}
                                          </div>
                                          <div className="dashboard-card__meta" style={{ marginTop: 6, textAlign: "left", alignSelf: "flex-start" }}>
                                            {item.role || item.tipo || ""}
                                          </div>

                                          <div style={{ marginTop: 10, width: "100%" }}>
                                            { (roleOf(item) === "cliente" || roleOf(item) === "varejista") && (
                                              <>
                                                <button
                                                  type="button"
                                                  className="dashboard-action-btn"
                                                  style={{ width: "100%" }}
                                                  onClick={() => toggleVinculo(item)}
                                                >
                                                  {vinculoExpanded[item.id] ? "Ocultar detalhes" : "Detalhes do vínculo"}
                                                </button>

                                                {vinculoLoading[item.id] && (
                                                  <div className="message" style={{ marginTop: 8 }}>Carregando...</div>
                                                )}

                                                {vinculoErrors[item.id] && (
                                                  <p className="message message--error" style={{ marginTop: 8 }}>{vinculoErrors[item.id]}</p>
                                                )}

                                                {vinculoExpanded[item.id] && !vinculoLoading[item.id] && !vinculoErrors[item.id] && (
                                                  <div style={{ marginTop: 10 }}>
                                                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Encomendas vinculadas</div>
                                                    {vinculos[item.id]?.encomendas?.length ? (
                                                      <div className="dashboard-alert-list">
                                                        {vinculos[item.id].encomendas.map((enc) => (
                                                          <article key={enc.id} className="dashboard-card" style={{ marginBottom: 8 }}>
                                                            <div className="dashboard-card__title">Encomenda #{enc.id}</div>
                                                            <div className="dashboard-card__meta">{enc.origem || "-"} → {enc.destino || "-"}</div>
                                                            <div className="dashboard-card__meta">Status: {enc.status || "-"}</div>
                                                          </article>
                                                        ))}
                                                      </div>
                                                    ) : (
                                                      <div className="dashboard-empty-alert">Nenhuma encomenda vinculada a este usuário.</div>
                                                    )}
                                                  </div>
                                                )}
                                              </>
                                            )}
                                          </div>

                                        </div>
                                      </div>

                                      <div className="dashboard-card__actions" style={{ display: "flex", justifyContent: "flex-end", width: "100%", marginTop: 10 }}>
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
                                    </>
                                  ) : (
                                    <>
                                      <div className="dashboard-card__header">
                                        <div className="dashboard-card__header-left">
                                          <div className="dashboard-card__title">{getItemTitle(item, section.id)}</div>
                                          {item.status && <StatusBadge status={item.status} />}
                                        </div>
                                      </div>
                                      <div className="dashboard-card__meta">{getItemMeta(item, section.id)}</div>

                                      <div className="dashboard-card__actions" style={{ display: "flex", justifyContent: "flex-end", width: "100%", marginTop: 12 }}>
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
                                    </>
                                  )}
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
