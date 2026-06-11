import React, { useContext, useEffect, useState } from "react";
import { FaEdit, FaKey, FaUser } from "react-icons/fa";
import Header from "../components/layout/Header";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PageContainer from "../components/layout/PageContainer";
import { AuthContext, normalizeRole } from "../context/AuthContext";
import api from "../services/api";
import { errorMessage } from "../services/sidaApi";

// Máscaras para CPF e telefone
const formatarCPF = (valor) => {
  const nums = valor.replace(/\D/g, "").slice(0, 11);
  if (nums.length <= 3) return nums;
  if (nums.length <= 6) return `${nums.slice(0, 3)}.${nums.slice(3)}`;
  if (nums.length <= 9) return `${nums.slice(0, 3)}.${nums.slice(3, 6)}.${nums.slice(6)}`;
  return `${nums.slice(0, 3)}.${nums.slice(3, 6)}.${nums.slice(6, 9)}-${nums.slice(9)}`;
};

const formatarTelefone = (valor) => {
  const nums = valor.replace(/\D/g, "").slice(0, 11);
  if (nums.length <= 2) return nums;
  if (nums.length <= 6) return `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
  if (nums.length <= 10) return `(${nums.slice(0, 2)}) ${nums.slice(2, 6)}-${nums.slice(6)}`;
  return `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7)}`;
};

const validarCPF = (cpf) => {
  if (!cpf) return true;
  const nums = cpf.replace(/\D/g, "");
  return nums.length === 11;
};

const validarTelefone = (telefone) => {
  if (!telefone) return true;
  const nums = telefone.replace(/\D/g, "");
  return nums.length >= 10 && nums.length <= 11;
};

function Perfil() {
  const { auth } = useContext(AuthContext);
  const [dados, setDados] = useState({ nome: "", email: "", role: "", cpf: "", telefone: "", sexo: "" });
  const [editavel, setEditavel] = useState(false);
  const [showSenha, setShowSenha] = useState(false);
  const [novaSenha, setNovaSenha] = useState("");
  const [status, setStatus] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    api
      .get("/usuarios/me")
      .then((response) => {
        if (mounted) setDados((current) => ({ ...current, ...response.data }));
      })
      .catch((error) => {
        if (mounted) setErro(errorMessage(error, "Erro ao carregar dados do usuário."));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    let novoValor = value;
    if (name === "cpf") novoValor = formatarCPF(value);
    if (name === "telefone") novoValor = formatarTelefone(value);

    setDados((current) => ({ ...current, [name]: novoValor }));
  };

  const getErrors = () => {
    const errors = [];
    if (dados.cpf && !validarCPF(dados.cpf)) {
      errors.push("CPF inválido. Deve ter 11 dígitos.");
    }
    if (dados.telefone && !validarTelefone(dados.telefone)) {
      errors.push("Telefone inválido. Deve ter 10 ou 11 dígitos.");
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus("");
    setErro("");

    // Valida CPF e telefone antes de enviar
    const validationErrors = getErrors();
    if (validationErrors.length > 0) {
      setErro(validationErrors.join(" "));
      setSaving(false);
      return;
    }

    try {
      await api.put("/usuarios/me", {
        nome: dados.nome,
        cpf: dados.cpf || null,
        telefone: dados.telefone || null,
        sexo: dados.sexo || null,
        senha: novaSenha || undefined,
      });

      setStatus("Perfil atualizado com sucesso.");
      setEditavel(false);
      setShowSenha(false);
      setNovaSenha("");
    } catch (error) {
      setErro(errorMessage(error, "Erro ao salvar alterações."));
    } finally {
      setSaving(false);
    }
  };

  const role = normalizeRole(dados.role || auth?.role);

  return (
    <PageContainer useBackground>
      <Header />

      <main className="page-content page-content--framed">
        <section className="page-card page-card--glass page-card--narrow profile-card">
          <div className="profile-actions">
            <button type="button" className="icon-button" onClick={() => setEditavel((current) => !current)} title="Editar perfil">
              <FaEdit />
            </button>
            <button type="button" className="icon-button" onClick={() => setShowSenha((current) => !current)} title="Alterar senha">
              <FaKey />
            </button>
          </div>

          <header className="page-header">
            <span className="page-eyebrow">SID-A</span>
            <h1 className="page-title">Perfil</h1>
            <p className="page-subtitle">Gerencie suas informações cadastrais e visualize seu perfil operacional.</p>
          </header>

          <form onSubmit={handleSubmit} className="section-stack">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                <FaUser />
              </div>
              <p className="profile-avatar-label">{role || "perfil pendente"}</p>
            </div>

            {loading && <p className="message">Carregando dados do perfil...</p>}
            {status && <p className="message message--success">{status}</p>}
            {erro && <p className="message message--error">{erro}</p>}

            <div className="form-grid form-grid--single">
              <Input label="Nome" name="nome" value={dados.nome || ""} onChange={handleChange} disabled={!editavel} />
              <Input label="E-mail" name="email" value={dados.email || ""} disabled />
              <Input label="Perfil" value={role || "Aguardando administrador"} disabled />
              <Input label="CPF" name="cpf" value={dados.cpf || ""} onChange={handleChange} disabled={!editavel} />
              <Input label="Telefone" name="telefone" value={dados.telefone || ""} onChange={handleChange} disabled={!editavel} />

              {showSenha && (
                <Input
                  label="Nova senha"
                  type="password"
                  value={novaSenha}
                  onChange={(event) => setNovaSenha(event.target.value)}
                  placeholder="Digite a nova senha"
                  disabled={!editavel}
                />
              )}
            </div>

            {editavel && (
              <div className="button-row">
                <Button type="submit" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar alterações"}
                </Button>
              </div>
            )}
          </form>
        </section>
      </main>
    </PageContainer>
  );
}

export default Perfil;
