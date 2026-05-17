import React, { useState } from 'react';
import api from '../services/api';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import FormContainer from '../components/ui/FormContainer';
import Loader from '../components/ui/Loader';
import { useNavigate } from 'react-router-dom';

function Cadastro() {
  const [form, setForm] = useState({ nome: "", email: "", senha: "", confirmar: "" });
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  // Inicializa o hook de navegação
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validar = () => {
    if (!form.nome || !form.email || !form.senha) return "Preencha todos os campos";
    if (form.senha !== form.confirmar) return "Senhas não coincidem";
    return null;
  };

  const handleCadastro = async () => {
    const erroValidacao = validar();
    if (erroValidacao) return setErro(erroValidacao);

    setLoading(true);
    setErro("");

    try {
      // Chamada para o backend SID-A
      await api.post("/auth/register", {
        nome: form.nome,
        email: form.email,
        senha: form.senha
      });
      
      // Feedback de sucesso e redirecionamento
      alert("Conta criada com sucesso!");
      navigate("/login"); 
      
    } catch (e) {
      // Tratamento de erro robusto para respostas do FastAPI
      const erroBackend = e.response?.data?.detail;
      
      if (Array.isArray(erroBackend)) {
        // Pega a mensagem detalhada do Pydantic 
        setErro(erroBackend[0].msg);
      } else if (typeof erroBackend === "string") {
        setErro(erroBackend);
      } else {
        setErro("Erro ao cadastrar. Verifique os dados ou a conexão.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormContainer title="Cadastro de Usuário">
      {/* Exibição amigável do erro */}
      {erro && (
        <p style={{ 
          color: 'red', 
          textAlign: 'center', 
          backgroundColor: '#ffe6e6', 
          padding: '10px', 
          borderRadius: '4px' 
        }}>
          {erro}
        </p>
      )}

      <Input 
        name="nome" 
        placeholder="Nome Completo" 
        value={form.nome} 
        onChange={handleChange} 
      />
      <Input 
        name="email" 
        type="email" 
        placeholder="E-mail" 
        value={form.email} 
        onChange={handleChange} 
      />
      <Input 
        name="senha" 
        type="password" 
        placeholder="Senha" 
        value={form.senha} 
        onChange={handleChange} 
      />
      <Input 
        name="confirmar" 
        type="password" 
        placeholder="Confirmar Senha" 
        value={form.confirmar} 
        onChange={handleChange} 
      />

      <Button onClick={handleCadastro} disabled={loading}>
        {loading ? <Loader /> : "Cadastrar"}
      </Button>

      <div style={{ marginTop: '15px', textAlign: 'center' }}>
        <p style={{ fontSize: '14px' }}>
          Já tem uma conta? <span 
            onClick={() => navigate("/login")} 
            style={{ color: '#007bff', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Faça login
          </span>
        </p>
      </div>
    </FormContainer>
  );
}

export default Cadastro;