import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// Página de cadastro (register).
// Valida senha/confirmar e manda POST /auth/register.
// Depois mostra mensagem e redireciona pro login.

// Componentes de UI do próprio projeto
import Button from "../components/ui/Button";
import FormContainer from "../components/ui/FormContainer";
import Input from "../components/ui/Input";
import Loader from "../components/ui/Loader";

// Contexto do tema (modo dark/light e fundo selecionado)
import { ThemeContext } from "../context/ThemeContext";

// Cliente Axios centralizado (com interceptor de token)
import api from "../services/api";

// Imagens de background utilizadas no formulário de autenticação
import bgAmazonia from "../assets/backgrounds/bg-amazonia.png";
import bgFloresta from "../assets/backgrounds/bg-floresta.png";
import bgOceano from "../assets/backgrounds/bg-oceano.png";

const backgrounds = {
  amazonia: bgAmazonia,
  floresta: bgFloresta,
  oceano: bgOceano,
};

/**
 * Página Cadastro (Register)
 *
 * Fluxo:
 * 1) Usuário preenche nome, e-mail e senha (inclui confirmarSenha)
 * 2) Valida se senha === confirmarSenha (validação simples no client)
 * 3) Envia POST /auth/register via api
 * 4) Em caso de sucesso, mostra mensagem e redireciona para /login
 *
 * Observação:
 * - O backend pode retornar mensagens detalhadas em error.response.data.detail.
 */
function Cadastro() {
  // Estado do formulário
  const [dados, setDados] = useState({ nome: "", email: "", senha: "", confirmarSenha: "" });

  // Mensagens de feedback para o usuário
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  // Controle de carregamento (para desabilitar botão e mostrar Loader)
  const [loading, setLoading] = useState(false);

  // Tema (background e modo de exibição)
  const { settings } = useContext(ThemeContext);

  // Router para navegar após o cadastro
  const navigate = useNavigate();

  // Atualiza campos do formulário usando o atributo name do input
  const handleChange = (event) => {
    setDados((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  // Submissão do formulário
  const handleCadastro = async (event) => {
    event.preventDefault();

    // Validação simples de consistência da senha
    if (dados.senha !== dados.confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setLoading(true);
    setErro("");
    setSucesso("");

    try {
      // Chamada ao backend de autenticação
      await api.post("/auth/register", {
        nome: dados.nome,
        email: dados.email,
        senha: dados.senha,
      });

      // Feedback positivo para o usuário
      setSucesso("Cadastro criado. Aguarde o administrador concluir sua configuração.");

      // Pequeno delay para o usuário ler a mensagem antes do redirect
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (error) {
      // Mensagem padrão (fallback) caso o backend não retorne detail
      setErro(error.response?.data?.detail || "Erro ao efetuar o cadastro. Verifique os dados.");
    } finally {
      // Sempre finalizar carregamento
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

