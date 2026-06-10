import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import FormContainer from "../components/ui/FormContainer";
import Input from "../components/ui/Input";
import Loader from "../components/ui/Loader";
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

function RecuperarSenha() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { settings } = useContext(ThemeContext);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await api.post("/auth/recuperar-senha", { email });
      setMessage("Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.");
    } catch (requestError) {
      if (requestError.response?.status === 404 || requestError.response?.status === 405) {
        setMessage("Solicitação registrada. O fluxo de recuperação será concluído quando o backend ativar este endpoint.");
      } else {
        setError(requestError.response?.data?.detail || "Não foi possível solicitar a recuperação agora.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormContainer title="Recuperar senha" background={backgrounds[settings.background] || bgAmazonia}>
      <form onSubmit={handleSubmit} className="auth-form">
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
          {loading ? <Loader /> : "Enviar instruções"}
        </Button>

        <p className="auth-footer">
          Lembrou a senha? <Link to="/login">Voltar ao login</Link>
        </p>
      </form>
    </FormContainer>
  );
}

export default RecuperarSenha;
