import React, { useState, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import FormContainer from '../components/ui/FormContainer';
import Loader from '../components/ui/Loader';
import { useNavigate } from "react-router-dom";

function Login() {
  const [dados, setDados] = useState({ email: "", senha: "" });
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => setDados({ ...dados, [e.target.name]: e.target.value });

  const handleLogin = async () => {
    setLoading(true);
    setErro("");
    
    console.log("====== INICIANDO TESTE DE LOGIN ======");
    console.log("1. Dados que serão enviados:", dados);

    try {
      const response = await api.post('/auth/login', {
        email: dados.email,
        senha: dados.senha
      });

      console.log("2. Resposta bruta do servidor Backend:", response.data);

      // Verificando se o token realmente existe na resposta
      if (response.data && response.data.token) {
        console.log("3. Sucesso! Token encontrado:", response.data.token);
        
        login(response.data);
        console.log("4. Função login() do Contexto executada.");
        
        console.log("5. Executando o redirecionamento para /dashboard...");
        navigate("/dashboard");
      } else {
        console.log("3. ALERTA: O backend respondeu, mas a propriedade 'token' não foi encontrada!");
        console.log("Chaves que vieram no objeto:", Object.keys(response.data || {}));
        setErro("Erro interno: formato de token inválido.");
      }

    } catch (e) {
      console.error("X. CAPTURADO NO CATCH - Ocorreu um erro na requisição:", e);
      if (e.response) {
        console.log("Dados do erro do backend:", e.response.data);
      }
      setErro(e.response?.data?.detail || "E-mail ou senha incorretos");
    } finally {
      setLoading(false);
      console.log("====== FIM DO TESTE ======");
    }
  };

  return (
    <FormContainer title="Login Sid-A">
      {erro && <p style={{ color: 'red', textAlign: 'center' }}>{erro}</p>}
      
      <Input 
        name="email" 
        type="email" 
        placeholder="E-mail" 
        value={dados.email} 
        onChange={handleChange} 
      />
      
      <Input 
        name="senha" 
        type="password" 
        placeholder="Senha" 
        value={dados.senha} 
        onChange={handleChange} 
      />

      <Button onClick={handleLogin} disabled={loading}>
        {loading ? <Loader /> : "Entrar"}
      </Button>
    </FormContainer>
  );
}

export default Login;