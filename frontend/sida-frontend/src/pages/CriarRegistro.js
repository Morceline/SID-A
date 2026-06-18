import React, { useEffect, useMemo, useState } from "react";
import { FaAnchor, FaShip, FaUserPlus } from "react-icons/fa";
import Header from "../components/layout/Header";
import { endpoints, errorMessage, postToFirstAvailable, putToFirstAvailable, getList } from "../services/sidaApi";

const buildUsuarioOptions = (usuarios) => {
  const normalized = Array.isArray(usuarios) ? usuarios : [];

  // Regra desejada: no “Criar Registro” do ADM, mostrar apenas usuários ainda NÃO tipados.
  // O placeholder de “tipagem” usado pelo painel de Admin é “usuarioBase”.
  // Como o backend pode variar entre usar `role` ou `tipo`, filtramos ambos.
  const isTyped = (u) => {
    const role = String(u?.role ?? "").toLowerCase().trim();
    const tipo = String(u?.tipo ?? "").toLowerCase().trim();

    const placeholder = "usuariobase";
    const hasMeaningfulRole = !!role && role !== placeholder;
    const hasMeaningfulTipo = !!tipo && tipo !== placeholder;
    return hasMeaningfulRole || hasMeaningfulTipo;
  };

  return normalized
    .filter((u) => !isTyped(u))
    .map((u) => {
      const nome = u.nome ? u.nome.trim() : "";
      const email = u.email ? u.email.trim() : "";

      let label = nome || email || `Usuário #${u.id}`;
      if (nome && email) label = `${nome} (${email})`;

      return { value: String(u.id), label };
    });
};


const buildEmbarcacaoOptions = (embarcacoes) => {
  return (Array.isArray(embarcacoes) ? embarcacoes : []).map((e) => ({
    value: String(e.id),
    label: e.nome || `Embarcação #${e.id}`,
  }));
};

const buildEncomendaOptions = (encomendas) => {
  return (Array.isArray(encomendas) ? encomendas : []).map((e) => ({
    value: String(e.id),
    label: e.descricao || `Encomenda #${e.id}`,
  }));
};

const buildBarqueiroOptions = (usuarios) => {
  return (Array.isArray(usuarios) ? usuarios : [])
    .filter((u) => u.role === "barqueiro")
    .map((u) => {
      const nome = (u.nome || "").trim();
      const label = nome || `Barqueiro #${u.id}`;
      return { value: String(u.id), label };
    });
};

const buildEncomendaComClienteOptions = (encomendas) => {
  return (Array.isArray(encomendas) ? encomendas : []).map((e) => ({
    value: String(e.id),
    label: e.descricao || `Encomenda #${e.id}`,
  }));
};

const buildViagemFields = (embarcacaoOptions, barqueiroOptions, encomendaOptions) => {
  // Campos do formulário de criação de viagem
  return [
    { name: "origem", label: "Origem", type: "text", required: true },
    { name: "destino", label: "Destino", type: "text", required: true },
    { name: "data_partida", label: "Data de partida", type: "datetime-local", required: true },
    { name: "barqueiro_id", label: "Barqueiro", type: "select", required: false, options: [{ value: "", label: "Nenhum" }, ...barqueiroOptions] },
    { name: "embarcacao_id", label: "Embarcação", type: "select", required: false, options: [{ value: "", label: "Nenhuma" }, ...embarcacaoOptions] },
    { name: "encomenda_ids", label: "Encomendas", type: "multiselect", required: false, options: encomendaOptions, noScroll: true },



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
  ];
};

const buildUsuarioFields = (usuarioOptions) => {
  const fields = [
    {
      name: "usuario_id",

      label: "Usuário",
      type: "select",
      required: true,
      options: usuarioOptions,
    },
    {
      name: "role",
      label: "Perfil",
      type: "select",
      required: true,
      options: [
        { value: "barqueiro", label: "Barqueiro" },
        { value: "cliente", label: "Cliente" },
        { value: "varejista", label: "Varejista" },
        { value: "admin", label: "Administrador" },
      ],
    },
  ];
  return fields;
};

const getThirdField = (role, embarcacaoOptions, encomendaOptions) => {
  // Regra nova: não permitir vincular barqueiro ↔ embarcação em "CriarRegistro".
  // Mantém apenas a vinculação de encomendas para cliente/varejista.
  if (role === "cliente" || role === "varejista") {
    return {
      name: "encomenda_ids",
      label: "Encomendas",
      type: "multiselect",
      required: false,
      options: encomendaOptions,
    };
  }
  return null;
};


const registrySections = (usuarios, embarcacoes, encomendas) => {
  const usuarioOptions = buildUsuarioOptions(usuarios);
  const embarcacaoOptions = buildEmbarcacaoOptions(embarcacoes);
  const encomendaOptions = buildEncomendaOptions(encomendas);
  // const barqueiroOptions = buildBarqueiroOptions(usuarios);
  // const encomendaComClienteOptions = buildEncomendaComClienteOptions(encomendas);


  return [
    {
      id: "usuarios",
      title: "Usuários",
      icon: FaUserPlus,
      description: "Atualize perfil e vincule embarcação ou encomenda.",
      submitLabel: "Atualizar",
      method: "PUT",
      endpoint: "/usuarios",
      fields: buildUsuarioFields(usuarioOptions),
      thirdField: getThirdField(null, embarcacaoOptions, encomendaOptions),
    },

    {
      id: "encomenda",
      title: "Encomenda",
      icon: FaAnchor,
      description: "Registre encomendas para clientes.",
      submitLabel: "Criar encomenda",
      method: "POST",
      endpoint: "/encomendas",
      fields: [
        { name: "descricao", label: "Descrição", type: "text", required: true },
        { name: "peso", label: "Peso (kg)", type: "number", required: true },
        { name: "origem", label: "Origem", type: "text", required: true },
        { name: "destino", label: "Destino", type: "text", required: true },
      ],
    },
    {
      id: "embarcacoes",
      title: "Embarcações",
      icon: FaShip,
      description: "Cadastre embarcações disponíveis para viagens fluviais.",
      submitLabel: "Criar embarcação",
      method: "POST",
      endpoint: "/embarcacoes",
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
      method: "POST",
      endpoint: "/viagens",
      fields: buildViagemFields(embarcacaoOptions, buildBarqueiroOptions(usuarios), buildEncomendaComClienteOptions(encomendas)),
    },
  ];
};


function CriarRegistro() {
  const [openSection, setOpenSection] = useState("usuarios");

  const [usuarios, setUsuarios] = useState([]);
  const [embarcacoes, setEmbarcacoes] = useState([]);
  const [encomendas, setEncomendas] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [sections, setSections] = useState([]);
  const [formData, setFormData] = useState({});

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [savingSection, setSavingSection] = useState("");

  const currentSection = useMemo(
    () => sections.find((section) => section.id === openSection),
    [openSection, sections]
  );

  // Computa options para selects
  const embarcacaoOptions = useMemo(
    () => buildEmbarcacaoOptions(embarcacoes),
    [embarcacoes]
  );
  const encomendaOptions = useMemo(
    () => buildEncomendaOptions(encomendas),
    [encomendas]
  );
  // const barqueiroOptions = useMemo(
  //   () => buildBarqueiroOptions(usuarios),
  //   [usuarios]
  // );



  // Computa o thirdField dinamicamente baseado no role selecionado
  const thirdField = useMemo(
    () => getThirdField(selectedRole, embarcacaoOptions, encomendaOptions),
    [selectedRole, embarcacaoOptions, encomendaOptions]
  );

  // Carrega usuários, embarcações e encomendas
  useEffect(() => {
    const loadData = async () => {
      try {
        const [resUsuarios, resEmbarcacoes, resEncomendas] = await Promise.all([
          getList(endpoints.usuarios),
          getList(endpoints.embarcacoes),
          getList(endpoints.encomendas),
        ]);
        setUsuarios(Array.isArray(resUsuarios) ? resUsuarios : []);
        setEmbarcacoes(Array.isArray(resEmbarcacoes) ? resEmbarcacoes : []);
        setEncomendas(Array.isArray(resEncomendas) ? resEncomendas : []);
      } catch (e) {
        console.error("Erro ao carregar dados:", e);
        setUsuarios([]);
        setEmbarcacoes([]);
        setEncomendas([]);
      }
    };
    loadData();
  }, []);

  // Atualiza sections quando usuarios/embarcacoes/encomendas mudam
  useEffect(() => {
    const newSections = registrySections(usuarios, embarcacoes, encomendas);
    setSections(newSections);
    // Inicializa formData com campos vazios para cada section
    const initial = {};
    newSections.forEach((s) => {
      initial[s.id] = {};
      s.fields.forEach((f) => {
        initial[s.id][f.name] = f.type === "multiselect" ? [] : "";
      });
      if (s.thirdField) {
        initial[s.id][s.thirdField.name] = "";
      }
    });
    setFormData(initial);
  }, [usuarios, embarcacoes, encomendas]);


  const handleChange = (sectionId, event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [sectionId]: {
        ...current[sectionId],
        [name]: value,
      },
    }));

    // Atualiza o role selecionado e limpa o campo третьего quando o perfil mudar
    if (sectionId === "usuarios" && name === "role") {
      setSelectedRole(value);
      setFormData((current) => ({
        ...current,
        usuarios: {
          ...current.usuarios,
          embarcacao_id: "",
          encomenda_id: "",
        },
      }));
    }
  };

  const handleSubmit = async (section, event) => {
    event.preventDefault();
    setStatus("");
    setError("");
    setSavingSection(section.id);

  const payload = { ...(formData[section.id] || {}) };

    // Normaliza arrays vindos do multiselect do thirdField no section “usuarios”
    if (section.method === "PUT" && section.id === "usuarios") {
      // Mantém arrays para o backend sincronizar N:N/1:N.
      // Se vier vazio, o backend vai sincronizar e remover os vínculos que não estão mais na seleção.
      if (Array.isArray(payload.encomenda_ids)) {
        payload.encomenda_ids = payload.encomenda_ids.map(Number).filter((id) => !isNaN(id));
      }
      if (Array.isArray(payload.embarcacao_ids)) {
        payload.embarcacao_ids = payload.embarcacao_ids.map(Number).filter((id) => !isNaN(id));
      }
    }

    // Converte campos "number" para Number
    section.fields
      .filter((f) => f.type === "number")
      .forEach((f) => {
        if (payload[f.name] === "" || payload[f.name] === undefined || payload[f.name] === null) return;
        payload[f.name] = Number(payload[f.name]);
      });

    try {
      if (section.method === "PUT" && section.id === "usuarios") {
        // Extrai o ID do usuário e faz PUT /usuario/{id}
        const usuarioId = payload.usuario_id;
        delete payload.usuario_id;

        // Regra nova: ignorar qualquer tentativa de enviar embarcação_id/embarcacao_ids do formulário de usuários.
        delete payload.embarcacao_id;
        delete payload.embarcacao_ids;

        // Remove campos vazios opcionais
        if (payload.encomenda_id === "") delete payload.encomenda_id;

        await putToFirstAvailable([`${section.endpoint}/${usuarioId}`], payload);
      } else if (section.id === "viagens") {

        // O cliente ja esta vinculado a encomenda, entao automaticamente fica atrelado a viagem
        // Converte encomenda_ids de array de strings para array de números
        if (payload.encomenda_ids && Array.isArray(payload.encomenda_ids)) {
          payload.encomenda_ids = payload.encomenda_ids.map(Number).filter((id) => !isNaN(id));
        } else {
          delete payload.encomenda_ids;
        }
        if (payload.embarcacao_id === "") delete payload.embarcacao_id;
        if (payload.barqueiro_id === "") delete payload.barqueiro_id;
        await postToFirstAvailable([section.endpoint], payload);
      } else {
        await postToFirstAvailable([section.endpoint], payload);
      }
      setStatus(`${section.title} salvo com sucesso.`);
      setFormData((current) => {
        const updated = { ...current };
        updated[section.id] = {};
        section.fields.forEach((f) => {
          updated[section.id][f.name] = f.type === "multiselect" ? [] : "";
        });
        // Limpa também o thirdField se existir
        if (section.id === "usuarios") {
          updated[section.id].embarcacao_ids = [];
          updated[section.id].encomenda_ids = [];
        }
        return updated;
      });
      if (section.id === "usuarios") {
        setSelectedRole("");
      }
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
                              ) : field.type === "multiselect" ? (
                                field.name === "encomenda_ids" && section.id === "viagens" ? (
                                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    <div
                                      style={{
                                        width: "100%",
                                        maxWidth: "100%",
                                        minWidth: 0,
                                        border: "1px solid rgba(0,0,0,0.12)",
                                        borderRadius: 12,
                                        padding: "12px 12px",
                                        background: "rgba(0,0,0,0.02)",
                                        boxShadow: "0 1px 0 rgba(0,0,0,0.03)",
                                        overflow: "visible",
                                      }}
                                    >
                                      {field.options?.map((option) => {
                                        const selectedValues = Array.isArray(formData?.[section.id]?.[field.name])
                                          ? formData[section.id][field.name].map(String)
                                          : [];
                                        const isSelected = selectedValues.includes(String(option.value));

                                        return (
                                          <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => {
                                              const next = isSelected
                                                ? (selectedValues || []).filter((v) => String(v) !== String(option.value))
                                                : Array.from(new Set([...(selectedValues || []), String(option.value)]));

                                              setFormData((current) => ({
                                                ...current,
                                                [section.id]: {
                                                  ...current[section.id],
                                                  [field.name]: next,
                                                },
                                              }));
                                            }}
                                            style={{
                                              width: "100%",
                                              textAlign: "left",
                                              display: "flex",
                                              alignItems: "center",
                                              justifyContent: "space-between",
                                              gap: 10,
                                              padding: "10px 12px",
                                              marginBottom: 8,
                                              borderRadius: 10,
                                              border: isSelected ? "1px solid #2e7d32" : "1px solid rgba(0,0,0,0.12)",
                                              background: isSelected ? "rgba(46,125,50,0.10)" : "var(--bg-elevated, rgba(0,0,0,0.02))",
                                              color: "var(--text-primary, #111)",
                                              cursor: "pointer",
                                              fontWeight: isSelected ? 800 : 500,
                                            }}
                                          >
                                            <span style={{ color: "var(--color-text, #263246)" }}>{option.label}</span>
                                            <span
                                              style={{
                                                color: isSelected ? "var(--color-success-text, #15914a)" : "var(--color-text-muted, rgba(0,0,0,0.35))",
                                                fontWeight: 800,
                                              }}
                                            >
                                              {isSelected ? "Selecionado" : ""}
                                            </span>

                                            {isSelected && (
                                              <span
                                                style={{
                                                  color: "var(--success-text, #15914a)",
                                                  fontWeight: 800,
                                                }}
                                              >
                                                ✓
                                              </span>
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ) : (
                                  <div
                                    style={{
                                      border: "1px solid rgba(226, 232, 240, 0.9)",
                                      borderRadius: 14,
                                      padding: 10,
                                      background: "rgba(255,255,255,0.02)",
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: 6,
                                    }}
                                  >
                                    {field.options?.map((option) => {
                                      const selected = (formData?.[section.id]?.[field.name] || [])
                                        .map(String)
                                        .includes(String(option.value));

                                      return (
                                        <label
                                          key={option.value}
                                          style={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: 10,
                                            cursor: "pointer",
                                            padding: "8px 10px",
                                            borderRadius: 10,
                                            border: selected ? "1px solid rgba(46,125,50,0.35)" : "1px solid rgba(0,0,0,0.08)",
                                            background: selected ? "rgba(46,125,50,0.10)" : "transparent",
                                          }}
                                        >
                                          <span style={{ fontWeight: 600, color: "var(--color-text)" }}>{option.label}</span>

                                          <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={(e) => {
                                              const current = Array.isArray(formData?.[section.id]?.[field.name])
                                                ? formData[section.id][field.name]
                                                : [];

                                              const next = e.target.checked
                                                ? Array.from(new Set([...current.map(String), String(option.value)]))
                                                : current.map(String).filter((v) => v !== String(option.value));

                                              setFormData((curr) => ({
                                                ...curr,
                                                [section.id]: {
                                                  ...curr[section.id],
                                                  [field.name]: next,
                                                },
                                              }));
                                            }}
                                          />
                                        </label>
                                      );
                                    })}
                                  </div>
                                )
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
                          {section.id === "usuarios" && selectedRole && thirdField && (
                            <label key={thirdField.name} className="field-group">
                              <span className="field-label">{thirdField.label}</span>

                          {thirdField.type === "multiselect" ? (
                                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                  <div
                                    style={{
                                      width: "100%",
                                      maxWidth: "100%",
                                      minWidth: 0,
                                      border: "1px solid rgba(0,0,0,0.12)",
                                      borderRadius: 12,
                                      padding: "12px 12px",
                                      background: "rgba(0,0,0,0.02)",
                                      boxShadow: "0 1px 0 rgba(0,0,0,0.03)",
                                      overflow: "visible",
                                    }}
                                  >
                                    {thirdField.options?.map((option) => {
                                      const selectedValues = Array.isArray(formData?.usuarios?.[thirdField.name])
                                        ? formData.usuarios[thirdField.name].map(String)
                                        : [];
                                      const isSelected = selectedValues.includes(String(option.value));

                                      return (
                                        <button
                                          key={option.value}
                                          type="button"
                                          onClick={() => {
                                            const next = isSelected
                                              ? (selectedValues || []).filter((v) => String(v) !== String(option.value))
                                              : Array.from(new Set([...(selectedValues || []), String(option.value)]));

                                            setFormData((current) => ({
                                              ...current,
                                              usuarios: {
                                                ...current.usuarios,
                                                [thirdField.name]: next,
                                              },
                                            }));
                                          }}
                                          style={{
                                            width: "100%",
                                            textAlign: "left",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: 10,
                                            padding: "10px 12px",
                                            marginBottom: 8,
                                            borderRadius: 10,
                                            border: isSelected
                                              ? "1px solid #2e7d32"
                                              : "1px solid rgba(0,0,0,0.12)",
                                            background: isSelected
                                              ? "rgba(46,125,50,0.10)"
                                              : "var(--bg-elevated, rgba(0,0,0,0.02))",
                                            color: "var(--text-primary, #111)",
                                            cursor: "pointer",
                                            fontWeight: isSelected ? 800 : 500,
                                          }}
                                        >
                                      <span style={{ color: "var(--color-text, #263246)" }}>{option.label}</span>
                                          <span

                                            style={{
                                              color: isSelected
                                                ? "var(--color-success-text, #15914a)"
                                                : "var(--color-text-muted, rgba(0,0,0,0.35))",
                                              fontWeight: 800,
                                            }}
                                          >
                                            {isSelected ? "Selecionado" : ""}
                                          </span>

                                          {isSelected && (
                                          <span
                                            style={{
                                              color: "var(--success-text, #15914a)",
                                              fontWeight: 800,
                                            }}
                                          >
                                            ✓
                                          </span>

                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ) : (
                                <select
                                  className="select-base"
                                  name={thirdField.name}
                                  value={Array.isArray(formData["usuarios"]?.[thirdField.name]) ? formData["usuarios"]?.[thirdField.name][0] : (formData["usuarios"]?.[thirdField.name] || "")}
                                  onChange={(event) => handleChange("usuarios", event)}
                                  required={thirdField.required}
                                >
                                  <option value="">Nenhuma</option>
                                  {thirdField.options?.map((option) => (
                                    <option key={option.value} value={option.value}>
                                      {option.label}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </label>
                          )}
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