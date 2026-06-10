import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

function Cadastro() {
  const [dados, setDados] = useState({ nome: "", email: "", senha: "", confirmarSenha: "" });
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [loading, setLoading] = useState(false);
  const { settings } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleChange = (event) => {
    setDados((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleCadastro = async (event) => {
    event.preventDefault();

    if (dados.senha !== dados.confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setLoading(true);
    setErro("");
    setSucesso("");

    try {
      await api.post("/auth/register", {
        nome: dados.nome,
        email: dados.email,
        senha: dados.senha,
      });

      setSucesso("Cadastro criado. Aguarde o administrador concluir sua configuração.");
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (error) {
      setErro(error.response?.data?.detail || "Erro ao efetuar o cadastro. Verifique os dados.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormContainer title="Criar conta" background={backgrounds[settings.background] || bgAmazonia}>
      <form onSubmit={handleCadastro} className="auth-form">
        {erro && <p className="message message--error">{erro}</p>}
        {sucesso && <p className="message message--success">{sucesso}</p>}

        <Input label="Nome completo" name="nome" placeholder="Seu nome completo" value={dados.nome} onChange={handleChange} required />
        <Input label="E-mail" name="email" type="email" placeholder="seu@email.com" value={dados.email} onChange={handleChange} required />
        <Input label="Senha" name="senha" type="password" placeholder="••••••••" value={dados.senha} onChange={handleChange} required />
        <Input
          label="Confirmar senha"
          name="confirmarSenha"
          type="password"
          placeholder="••••••••"
          value={dados.confirmarSenha}
          onChange={handleChange}
          required
        />

        <Button type="submit" disabled={loading}>
          {loading ? <Loader /> : "Cadastrar"}
        </Button>

        <p className="auth-footer">
          Já possui cadastro? <Link to="/login">Fazer login</Link>
        </p>
      </form>
    </FormContainer>
  );
}

export default Cadastro;
