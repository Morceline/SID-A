/* token,
role,
login,
logout
*/

import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  // Estado global de autenticação
  const [auth, setAuth] = useState(null);

  // Controle de carregamento inicial
  const [loading, setLoading] = useState(true);

  /*
    useEffect:
    Executa automaticamente quando o sistema inicia.
    Objetivo:
    - recuperar sessão salva
    - manter usuário logado após F5
  */

  useEffect(() => {

    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const nome = localStorage.getItem('nome');

    // Se existir token salvo:
    if (token) {

      // Configura automaticamente o token em TODAS requisições futuras
      api.defaults.headers.Authorization = `Bearer ${token}`;

      // Alimenta estado global
      setAuth({
        token,
        role,
        nome
      });
    }

    setLoading(false);

  }, []);

  /*
    LOGIN
    Salva sessão globalmente
  */

  const login = (data) => {

    // Persistência local
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('nome', data.nome);

    // Configura token global nas requisições
    api.defaults.headers.Authorization = `Bearer ${data.token}`;

    // Atualiza estado React
    setAuth({
      token: data.token,
      role: data.role,
      nome: data.nome
    });
  };

  /*
    LOGOUT
    Limpa sessão inteira
  */

  const logout = () => {

    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('nome');

    delete api.defaults.headers.Authorization;

    setAuth(null);
  };

  /*
    Provider:
    Compartilha autenticação com todo o sistema
  */

  return (
    <AuthContext.Provider
      value={{
        auth,
        login,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

