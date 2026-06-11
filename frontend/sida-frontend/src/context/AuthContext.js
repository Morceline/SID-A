import React, { createContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

export const AuthContext = createContext();

const roleAliases = {
  administrador: "admin",
  admin: "admin",
  barqueiro: "barqueiro",
  cliente: "cliente",
  varejista: "varejista",
  usuariobase: "usuarioBase",
  "usuario-base": "usuarioBase",
  base: "usuarioBase",
};

export const normalizeRole = (role) => {
  if (!role) return "";
  const normalized = String(role).trim().toLowerCase();
  return roleAliases[normalized] || normalized;
};

const clearStoredAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("nome");
  delete api.defaults.headers.Authorization;
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        clearStoredAuth();
        if (mounted) setLoading(false);
        return;
      }

      api.defaults.headers.Authorization = `Bearer ${token}`;

      try {
        const response = await api.get("/usuarios/me");
        const user = response.data || {};
        const role = normalizeRole(user.role || localStorage.getItem("role"));
        const nome = user.nome || localStorage.getItem("nome") || "";

        localStorage.setItem("role", role);
        localStorage.setItem("nome", nome);

        if (mounted) {
          setAuth({
            token,
            role,
            nome,
            user,
          });
        }
      } catch (error) {
        clearStoredAuth();
        if (mounted) setAuth(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  const login = (data) => {
    const token = data.token || data.access_token;
    const role = normalizeRole(data.role || data.perfil);
    const nome = data.nome || data.name || "";

    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    localStorage.setItem("nome", nome);

    api.defaults.headers.Authorization = `Bearer ${token}`;

    setAuth({
      token,
      role,
      nome,
      user: data.user || null,
    });
  };

  const logout = () => {
    clearStoredAuth();
    setAuth(null);
  };

  const value = useMemo(
    () => ({
      auth,
      login,
      logout,
      loading,
      normalizeRole,
    }),
    [auth, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
