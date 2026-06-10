import React, { useEffect, useMemo, useState } from "react";


import { FaAnchor, FaShip, FaUserPlus } from "react-icons/fa";
import Header from "../components/layout/Header";
import { errorMessage, postToFirstAvailable, getList } from "../services/sidaApi";


const registrySections = (usuarios) => {
  const usuarioOptions = (Array.isArray(usuarios) ? usuarios : []).map((u) => {
    const nome = (u.nome || "").trim();
    const email = (u.email || "").trim();

    let label = nome;
    if (!label && email) label = email;
    if (label && email) label = `${label} (${email})`;
    if (!label) label = `Usuário #${u.id}`;

    // select.value deve ser string
    return {
      value: String(u.id),
      label,
    };
  });

  return [
    {
      id: "usuarios",
      title: "Usuários",
      icon: FaUserPlus,
      description: "Vincule perfis iniciais para usuários cadastrados (sem senha).",
      submitLabel: "Salvar vínculo",
      endpoints: ["/usuario/vinculos"],
      fields: [
        {
          name: "tipo",
          label: "Tipo de vínculo",
          type: "select",
          required: true,
          options: [
            { value: "barqueiro_embarcacao", label: "Barqueiro ↔ Embarcação" },
            { value: "cliente_encomenda", label: "Cliente ↔ Encomenda" },
          ],
        },
        {
          name: "usuario_id",
          label: "Usuário (nome/conta)",
          type: "select",
          required: true,
          options: usuarioOptions,
        },
        {
          name: "embarcacao_id",
          label: "ID da embarcação",
          type: "number",
          required: false,
        },
        {
          name: "encomenda_id",
          label: "ID da encomenda",
          type: "number",
          required: false,
        },
      ],
    },
    {
      id: "encomenda",
      title: "Encomenda",
      icon: FaAnchor,
      description: "Registre encomendas para clientes.",
      submitLabel: "Criar encomenda",
      endpoints: ["/encomendas"],
      fields: [
        { name: "cliente_id", label: "ID do cliente", type: "number", required: true },
        { name: "origem", label: "Origem", type: "text", required: true },
        { name: "destino", label: "Destino", type: "text", required: true },
        { name: "status", label: "Status", type: "text", required: false },
      ],
    },
    {
      id: "embarcacoes",
      title: "Embarcações",
      icon: FaShip,
      description: "Cadastre embarcações disponíveis para viagens fluviais.",
      submitLabel: "Criar embarcação",
      endpoints: ["/embarcacoes"],
      fields: [
        { name: "nome", label: "Nome", type: "text", required: true },
        { name: "tipo", label: "Tipo", type: "text", required: true },
        { name: "capacidade", label: "Capacidade", type: "number", required: true },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: [
            { value: "disponivel", label: "Disponível" },
            { value: "em_operacao", label: "Em operação" },
            { value: "manutencao", label: "Manutenção" },
          ],
        },
      ],
    },
    {
      id: "viagens",
      title: "Viagens",
      icon: FaAnchor,
      description: "Registre origem, destino, datas e embarcação vinculada.",
      submitLabel: "Criar viagem",
      endpoints: ["/viagens", "/eventos/viagem"],
      fields: [
        { name: "origem", label: "Origem", type: "text", required: true },
        { name: "destino", label: "Destino", type: "text", required: true },
        { name: "data_partida", label: "Data de partida", type: "datetime-local", required: true },
        { name: "data_chegada", label: "Data de chegada", type: "datetime-local" },
        { name: "embarcacao_id", label: "ID da embarcação", type: "number" },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: [
            { value: "programada", label: "Programada" },
            { value: "em_andamento", label: "Em andamento" },
            { value: "concluida", label: "Concluída" },
          ],
        },
      ],
    },
  ];
};


const initialValues = registrySections([]).reduce((acc, section) => {

  acc[section.id] = {};
  return acc;
}, {});

function CriarRegistro() {
  const [openSection, setOpenSection] = useState("usuarios");

  const [usuarios, setUsuarios] = useState([]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sections = useMemo(() => registrySections(usuarios), [usuarios]);

  const [formData, setFormData] = useState(initialValues);


  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [savingSection, setSavingSection] = useState("");

  const currentSection = useMemo(
    () => sections.find((section) => section.id === openSection),
    [openSection, sections]
  );

  // Carrega lista de usuários para facilitar o vínculo (card Usuários)
  // Importante: carregar quando a tela abrir pode não disparar em alguns casos.
  // Então fazemos "lazy load": se ainda não carregou, carregamos no mount.
  useEffect(() => {
    if (openSection !== "usuarios" && usuarios.length > 0) return;

    const loadUsuarios = async () => {
      try {
        const res = await getList("/usuario");
        setUsuarios(Array.isArray(res) ? res : []);
      } catch (e) {
        setUsuarios([]);
      }
    };

    loadUsuarios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSection]);





  const handleChange = (sectionId, event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [sectionId]: {
        ...current[sectionId],
        [name]: value,
      },
    }));
  };

  const handleSubmit = async (section, event) => {
    event.preventDefault();
    setStatus("");
    setError("");
    setSavingSection(section.id);

    const payload = { ...(formData[section.id] || {}) };

    // Converte campos "number" para Number, já que inputs/select retornam strings
    section.fields
      .filter((f) => f.type === "number")
      .forEach((f) => {
        if (payload[f.name] === "" || payload[f.name] === undefined || payload[f.name] === null) return;
        payload[f.name] = Number(payload[f.name]);
      });

    // Converte também usuario_id, pois o select de vínculo é tratado como campo obrigatório (type select)
    if (section.id === "usuarios" && payload.usuario_id !== undefined && payload.usuario_id !== "") {
      payload.usuario_id = Number(payload.usuario_id);
    }

    try {
      await postToFirstAvailable(section.endpoints, payload);
      setStatus(`${section.title} salvo com sucesso.`);
      setFormData((current) => ({ ...current, [section.id]: {} }));
    } catch (requestError) {
      setError(errorMessage(requestError, `Não foi possível salvar ${section.title.toLowerCase()}.`));
    } finally {
      setSavingSection("");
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
                <div className="dashboard-panel__title">Criar ou vincular registros</div>
                <p className="dashboard-helper-text">Área exclusiva do Administrador.</p>
              </div>
            </div>

            <div className="dashboard-panel__body">
              {status && <p className="message message--success">{status}</p>}
              {error && <p className="message message--error">{error}</p>}
            </div>
          </section>

          <div className="dashboard-grid">
            {sections.map((section) => {

              const Icon = section.icon;
              const open = currentSection?.id === section.id;

              return (
                <section key={section.id} className="dashboard-section">
                  <div className="dashboard-section__header">
                    <div className="dashboard-section__header-left">
                      <span className="dashboard-icon-btn">
                        <Icon />
                      </span>
                      <div>
                        <div className="dashboard-section__title">{section.title}</div>
                        <p className="dashboard-helper-text">{section.description}</p>
                      </div>
                    </div>

                    <button type="button" className="dashboard-chevron-btn" onClick={() => setOpenSection(open ? "" : section.id)}>
                      {open ? "⌃" : "⌄"}
                    </button>
                  </div>

                  {open && (
                    <div className="dashboard-section__body">
                      <form className="dashboard-form" onSubmit={(event) => handleSubmit(section, event)}>
                        <div className="dashboard-form-grid">
                          {section.fields.map((field) => (
                            <label key={field.name} className="field-group">
                              <span className="field-label">{field.label}</span>
                              {field.type === "select" ? (
                                <select
                                  className="select-base"
                                  name={field.name}
                                  value={formData[section.id]?.[field.name] || ""}
                                  onChange={(event) => handleChange(section.id, event)}
                                  required={field.required}
                                >
                                  <option value="">Selecione</option>
                                  {field.options?.map((option) => (
                                    <option key={option.value} value={option.value}>
                                      {option.label}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  className="input-base"
                                  name={field.name}
                                  type={field.type}
                                  value={formData[section.id]?.[field.name] || ""}
                                  onChange={(event) => handleChange(section.id, event)}
                                  required={field.required}
                                />
                              )}
                            </label>
                          ))}
                        </div>

                        <div className="dashboard-form-actions">
                          <button type="submit" className="dashboard-action-btn" disabled={savingSection === section.id}>
                            {savingSection === section.id ? "Salvando..." : section.submitLabel}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

export default CriarRegistro;
