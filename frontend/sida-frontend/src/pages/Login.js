import React, { useContext, useEffect, useState } from "react";
import { FaApple, FaGoogle, FaMicrosoft } from "react-icons/fa";

// Página de autenticação do usuário.
// Suporta login por senha e por magic-link (token na URL).

import { Link, useNavigate, useSearchParams } from "react-router-dom";

// Componentes reutilizáveis de UI
import Button from "../components/ui/Button";
import FormContainer from "../components/ui/FormContainer";
import Input from "../components/ui/Input";
import Loader from "../components/ui/Loader";

// Contextos do app (autenticação e tema)
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

// Cliente HTTP centralizado (baseURL + interceptor de token)
import api from "../services/api";

// Imagens de background (tema de fundo configurável)
import bgAmazonia from "../assets/backgrounds/bg-amazonia.png";
import bgFloresta from "../assets/backgrounds/bg-floresta.png";
import bgOceano from "../assets/backgrounds/bg-oceano.png";

const backgrounds = {
  amazonia: bgAmazonia,
  floresta: bgFloresta,
  oceano: bgOceano,
};

/**
 * Página Login
 *
 * Implementa 2 fluxos (mesma tela, alternável):
 * - Login por senha: POST /auth/login
 * - Login por magic-link (token na URL -> troca por JWT):
 *   - Enviar link: POST /auth/magic-link
 *   - Verificar/trocar: POST /auth/verificar-magic-link?token=...
 *
 * Observações:
 * - Para desenvolvimento, o backend pode retornar debug_link e o frontend
 *   armazena em window.__debug_magic_link para exibir o link.
 */
function Login() {
  // Tela de login com 2 modos:
  // 1) login por senha
  // 2) login por magic-link (token na URL trocado por JWT)


  const [dados, setDados] = useState({ email: "", senha: "" });
  const [erro, setErro] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [modoMagic, setModoMagic] = useState(false);
  const { login } = useContext(AuthContext);
  const { settings } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const verificarMagicLink = async (token) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/verificar-magic-link", null, {
        params: { token }
      });

      if (response.data.token) {
        login(response.data);
        navigate("/dashboard", { replace: true });
      }
    } catch (error) {
      setErro(error.response?.data?.detail || "Link expirado ou inválido.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      verificarMagicLink(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleChange = (event) => {

    setDados((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErro("");
    setInfo("");

    try {
      const response = await api.post("/auth/login", {
        email: dados.email,
        senha: dados.senha,
      });

      if (!response.data?.token && !response.data?.access_token) {
        setErro("Erro interno: formato de token inválido.");
        return;
      }

      login(response.data);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErro(error.response?.data?.detail || "E-mail ou senha incorretos.");
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErro("");
    setInfo("");

    try {
      const response = await api.post("/auth/magic-link", {
        email: dados.email
      });

      if (response.data.debug_link) {
        // Em desenvolvimento, mostra o link
        setMagicLinkSent(true);
        setInfo(`Link enviado! Clique no link recebido por email.`);
        // Armazena o link para desenvolvimento
        window.__debug_magic_link = response.data.debug_link;
        console.log("Magic Link:", response.data.debug_link);
      } else {
        setMagicLinkSent(true);
        setInfo(`Link enviado para ${dados.email}. Verifique sua caixa de entrada.`);
      }
    } catch (error) {
      setErro(error.response?.data?.detail || "Não foi possível enviar o link.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    setErro("");
    setInfo(`Login com ${provider} será integrado em breve! Por ahora, use email + senha.`);
  };

  const toggleModo = () => {
    setModoMagic(!modoMagic);
    setErro("");
    setInfo("");
    setMagicLinkSent(false);
  };

  return (
    <FormContainer title="Acessar conta" background={backgrounds[settings.background] || bgAmazonia}>
      {modoMagic && magicLinkSent ? (
        <div className="auth-form">
          {info && <p className="message message--success">{info}</p>}
          {erro && <p className="message message--error">{erro}</p>}

          <div className="message message--info">
            <p>Enviamos um link de acesso para <strong>{dados.email}</strong></p>
            <p style={{ fontSize: "0.85em", marginTop: "8px" }}>
              Clique no link para entrar automaticamente.
            </p>
            {window.__debug_magic_link && (
              <div style={{ marginTop: "12px", padding: "8px", background: "rgba(0,0,0,0.2)", borderRadius: "4px" }}>
                <p style={{ fontSize: "0.75em" }}>Link para teste:</p>
                <a href={window.__debug_magic_link} style={{ fontSize: "0.8em", wordBreak: "break-all" }}>
                  {window.__debug_magic_link}
                </a>
              </div>
            )}
          </div>

          <button type="button" className="link-button" onClick={toggleModo}>
            Voltar ao login normal
          </button>
        </div>
      ) : (
        <form onSubmit={modoMagic ? handleMagicLink : handleLogin} className="auth-form">
          {erro && <p className="message message--error">{erro}</p>}
          {info && <p className="message">{info}</p>}

          <Input
            label="E-mail"
            name="email"
            type="email"
            placeholder="seu@email.com"
            value={dados.email}
            onChange={handleChange}
            required
          />

          {!modoMagic && (
            <Input
              label="Senha"
              name="senha"
              type="password"
              placeholder="••••••••"
              value={dados.senha}
              onChange={handleChange}
              required
            />
          )}

          {!modoMagic && (
            <div className="auth-link-row">
              <Link to="/recuperar-senha">Esqueceu a senha?</Link>
            </div>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? <Loader /> : modoMagic ? "Enviar link de acesso" : "Entrar"}
          </Button>

          {!modoMagic && (
            <>
              <div className="auth-divider">
                <span />
                <strong>Ou entre com</strong>
                <span />
              </div>

              <div className="auth-social-grid" aria-label="Entrar com provedor social">
                <button type="button" className="auth-social-btn" onClick={() => handleSocialLogin("Google")} title="Entrar com Google">
                  <FaGoogle />
                </button>
                <button type="button" className="auth-social-btn" onClick={() => handleSocialLogin("Apple")} title="Entrar com Apple">
                  <FaApple />
                </button>
                <button type="button" className="auth-social-btn" onClick={() => handleSocialLogin("Microsoft")} title="Entrar com Microsoft">
                  <FaMicrosoft />
                </button>
              </div>
            </>
          )}

          <button type="button" className="link-button" onClick={toggleModo}>
            {modoMagic ? "Usar senha" : "Receber link por email"}
          </button>

          <p className="auth-footer">
            Não tem uma conta? <Link to="/cadastro">Cadastre-se</Link>
          </p>
        </form>
      )}
    </FormContainer>
  );
}

export default Login;
