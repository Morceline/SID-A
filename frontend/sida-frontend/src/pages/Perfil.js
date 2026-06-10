import React, { useContext, useEffect, useState } from "react";
import { FaEdit, FaKey, FaUser } from "react-icons/fa";
import Header from "../components/layout/Header";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PageContainer from "../components/layout/PageContainer";
import { AuthContext, normalizeRole } from "../context/AuthContext";
import api from "../services/api";
import { errorMessage } from "../services/sidaApi";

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
      .get("/usuario/me")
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
    setDados((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus("");
    setErro("");

    try {
      await api.put("/usuario/me", {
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
