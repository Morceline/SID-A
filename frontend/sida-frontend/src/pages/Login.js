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

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErro("");
    
    try {
      const response = await api.post('/auth/login', {
        email: dados.email,
        senha: dados.senha
      });

      if (response.data && response.data.token) {
        login(response.data);
        navigate("/dashboard");
      } else {
        setErro("Erro interno: formato de token inválido.");
      }
    } catch (e) {
      setErro(e.response?.data?.detail || "E-mail ou senha incorretos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormContainer title="Acessar Conta">
      <form onSubmit={handleLogin} className="w-full flex flex-col">
        
        {erro && (
          <p className="text-red-500 text-center font-medium bg-red-500/10 py-2 rounded-lg text-sm mb-4 block w-full">
            {erro}
          </p>
        )}
        
        <Input 
          label="Email"
          name="email" 
          type="email" 
          placeholder="seu@email.com" 
          value={dados.email} 
          onChange={handleChange} 
        />
        
        <Input 
          label="Senha"
          name="senha" 
          type="password" 
          placeholder="••••••••" 
          value={dados.senha} 
          onChange={handleChange} 
        />

        <div className="text-right mb-4 block w-full">
          <a href="#" className="text-white/90 text-sm font-medium underline hover:text-white transition-colors">
            Esqueceu a senha?
          </a>
        </div>

        <Button 
          type="submit" 
          disabled={loading} 
          style={{ backgroundImage: "linear-gradient(90deg, rgb(45, 95, 77) 0%, rgb(58, 107, 124) 100%)" }}
          className="w-full py-4 rounded-xl font-semibold text-white text-base shadow-md block transition-all active:scale-[0.98]"
        >
          {loading ? <Loader /> : "Entrar"}
        </Button>

        {/* Divisor */}
        <div className="flex items-center gap-4 my-6 w-full">
          <div className="flex-1 h-px bg-white/30" />
          <span className="text-white/80 font-medium text-sm whitespace-nowrap">Ou entre com</span>
          <div className="flex-1 h-px bg-white/30" />
        </div>

        {/* Provedores Sociais Corrigidos de size-* para w-* h-* */}
        <div className="flex justify-center gap-4 w-full mb-6">
          <button type="button" className="w-14 h-14 rounded-full bg-white flex items-center justify-center hover:bg-gray-100 transition-colors shadow-sm shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92(3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          </button>
          <button type="button" className="w-14 h-14 rounded-full bg-white flex items-center justify-center hover:bg-gray-100 transition-colors shadow-sm shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24"><path fill="#000000" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
          </button>
          <button type="button" className="w-14 h-14 rounded-full bg-white flex items-center justify-center hover:bg-gray-100 transition-colors shadow-sm shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 23 23"><path fill="#F25022" d="M0 0h11v11H0z"/><path fill="#00A4EF" d="M12 0h11v11H12z"/><path fill="#7FBA00" d="M0 12h11v11H0z"/><path fill="#FFB900" d="M12 12h11v11H12z"/></svg>
          </button>
        </div>

        <div className="text-center block w-full">
          <p className="text-white/80 text-sm">
            Não tem uma conta?{" "}
            <a href="#" className="font-semibold underline text-white hover:text-white/90 transition-colors">
              Cadastre-se
            </a>
          </p>
        </div>

      </form>
    </FormContainer>
  );
}

export default Login;