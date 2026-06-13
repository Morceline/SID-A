import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// Página de “esqueci minha senha”.
// Tem 2 etapas: solicitar código e depois redefinir com token.

// Componentes reutilizáveis de UI
import Button from "../components/ui/Button";
import FormContainer from "../components/ui/FormContainer";
import Input from "../components/ui/Input";
import Loader from "../components/ui/Loader";

// Contexto do tema (usa settings.background para escolher o background)
import { ThemeContext } from "../context/ThemeContext";

// Cliente Axios centralizado (com interceptor de token quando aplicável)
import api from "../services/api";

// Imagens de background do tema
import bgAmazonia from "../assets/backgrounds/bg-amazonia.png";
import bgFloresta from "../assets/backgrounds/bg-floresta.png";
import bgOceano from "../assets/backgrounds/bg-oceano.png";

const backgrounds = {
  amazonia: bgAmazonia,
  floresta: bgFloresta,
  oceano: bgOceano,
};

/**
 * Página Recuperar Senha
 *
 * Implementa 2 etapas:
 * 1) Solicitar recuperação (POST /auth/recuperar-senha)
 *    - Recebe um token (para dev) ou orienta via mensagem
 * 2) Redefinir senha (POST /auth/redefinir-senha)
 *    - Valida senha/confirmar e envia email + token + nova_senha
 *
 * Observação:
 * - Em produção, o token deve chegar via email; no código front, o token fica em state.
 */
function RecuperarSenha() {
  // etapa=1: formulário para solicitar código
  // etapa=2: formulário para redefinir senha usando token
  const [etapa, setEtapa] = useState(1);

  // Dados usados nas duas etapas
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  // Estados de UI/feedback
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Tema e navegação
  const { settings } = useContext(ThemeContext);
  const navigate = useNavigate();


  const handleGerarCodigo = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await api.post("/auth/recuperar-senha", { email });

      if (response.data.token) {
        setToken(response.data.token);
        setEtapa(2);
        setMessage("Código gerado! Agora defina sua nova senha.");
      } else {
        setMessage("Se o e-mail estiver cadastrado, enviaremos as instruções.");
      }
    } catch (requestError) {
      if (requestError.response?.status === 404 || requestError.response?.status === 405) {
        setMessage("Solicitação registrada. Em produção, você receberá um email.");
      } else {
        setError(requestError.response?.data?.detail || "Não foi possível solicitar a recuperação.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRedefinir = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    if (novaSenha !== confirmarSenha) {
      setError("As senhas não conferem.");
      setLoading(false);
      return;
    }

    if (novaSenha.length < 4) {
      setError("A senha deve ter pelo menos 4 caracteres.");
      setLoading(false);
      return;
    }

    // Usa o token que o backend retornou
    const tokenEnviado = token || token;

    try {
      await api.post("/auth/redefinir-senha", {
        email,
        token: tokenEnviado,
        nova_senha: novaSenha
      });

      setMessage("Senha redefinida com sucesso!");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Não foi possível redefinir a senha.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormContainer title="Recuperar senha" background={backgrounds[settings.background] || bgAmazonia}>
      {etapa === 1 ? (
        <form onSubmit={handleGerarCodigo} className="auth-form">
          {message && <p className="message message--success">{message}</p>}
          {error && <p className="message message--error">{error}</p>}

          <Input
            label="E-mail"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="seu@email.com"
            required
          />

          <Button type="submit" disabled={loading}>
            {loading ? <Loader /> : "Gerar código"}
          </Button>

          <p className="auth-footer">
            Lembrou a senha? <Link to="/login">Voltar ao login</Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleRedefinir} className="auth-form">
          {message && <p className="message message--success">{message}</p>}
          {error && <p className="message message--error">{error}</p>}

          <div className="message message--info">
            Código de recuperação: <strong>{token}</strong>
          </div>

          <Input
            label="Código"
            type="text"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder="Código de 6 dígitos"
            maxLength={6}
            required
          />

          <Input
            label="Nova senha"
            type="password"
            value={novaSenha}
            onChange={(event) => setNovaSenha(event.target.value)}
            placeholder="Mínimo 4 caracteres"
            required
          />

          <Input
            label="Confirmar senha"
            type="password"
            value={confirmarSenha}
            onChange={(event) => setConfirmarSenha(event.target.value)}
            placeholder="Repita a senha"
            required
          />

          <Button type="submit" disabled={loading}>
            {loading ? <Loader /> : "Redefinir senha"}
          </Button>

          <p className="auth-footer">
            <button type="button" className="link-button" onClick={() => { setEtapa(1); setMessage(""); }}>
              Voltar
            </button>
          </p>
        </form>
      )}
    </FormContainer>
  );
}

export default RecuperarSenha;