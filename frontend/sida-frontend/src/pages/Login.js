import React, { useContext, useState } from "react";
import { FaApple, FaGoogle, FaMicrosoft } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import FormContainer from "../components/ui/FormContainer";
import Input from "../components/ui/Input";
import Loader from "../components/ui/Loader";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import api from "../services/api";

import bgAmazonia from "../assets/backgrounds/bg-amazonia.png";
import bgFloresta from "../assets/backgrounds/bg-floresta.png";
import bgOceano from "../assets/backgrounds/bg-oceano.png";

const backgrounds = {
  amazonia: bgAmazonia,
  floresta: bgFloresta,
  oceano: bgOceano,
};

function Login() {
  const [dados, setDados] = useState({ email: "", senha: "" });
  const [erro, setErro] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const { settings } = useContext(ThemeContext);
  const navigate = useNavigate();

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

  const handleSocialLogin = (provider) => {
    setErro("");
    setInfo(`Entrada com ${provider} ainda não está conectada ao backend.`);
  };

  return (
    <FormContainer title="Acessar conta" background={backgrounds[settings.background] || bgAmazonia}>
      <form onSubmit={handleLogin} className="auth-form">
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

        <Input
          label="Senha"
          name="senha"
          type="password"
          placeholder="••••••••"
          value={dados.senha}
          onChange={handleChange}
          required
        />

        <div className="auth-link-row">
          <Link to="/recuperar-senha">Esqueceu a senha?</Link>
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? <Loader /> : "Entrar"}
        </Button>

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

        <p className="auth-footer">
          Não tem uma conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </form>
    </FormContainer>
  );
}

export default Login;
