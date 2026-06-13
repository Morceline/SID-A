import React from "react";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./routes/PrivateRoute";

// Este arquivo controla as rotas do app (login/cadastro/dashboard etc.).
// As páginas protegidas passam por PrivateRoute, que checa auth/roles.


import Cadastro from "./pages/Cadastro";
import Configuracoes from "./pages/Configuracoes";
import CriarRegistro from "./pages/CriarRegistro";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Perfil from "./pages/Perfil";
import Privacidade from "./pages/Privacidade";
import RecuperarSenha from "./pages/RecuperarSenha";
import Sobre from "./pages/Sobre";
import Suporte from "./pages/Suporte";
import Termos from "./pages/Termos";

function Protected({ children, allowedRoles }) {
  return <PrivateRoute allowedRoles={allowedRoles}>{children}</PrivateRoute>;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/recuperar-senha" element={<RecuperarSenha />} />

          <Route
            path="/dashboard"
            element={
              <Protected>
                <Dashboard />
              </Protected>
            }
          />
          <Route
            path="/perfil"
            element={
              <Protected>
                <Perfil />
              </Protected>
            }
          />
          <Route
            path="/configuracoes"
            element={
              <Protected>
                <Configuracoes />
              </Protected>
            }
          />
          <Route
            path="/suporte"
            element={
              <Protected>
                <Suporte />
              </Protected>
            }
          />
          <Route
            path="/sobre"
            element={
              <Protected>
                <Sobre />
              </Protected>
            }
          />
          <Route
            path="/termos"
            element={
              <Protected>
                <Termos />
              </Protected>
            }
          />
          <Route
            path="/privacidade"
            element={
              <Protected>
                <Privacidade />
              </Protected>
            }
          />
          <Route
            path="/criar-registro"
            element={
              <Protected allowedRoles={["admin"]}>
                <CriarRegistro />
              </Protected>
            }
          />
          <Route path="/CriarRegistro" element={<Navigate to="/criar-registro" replace />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
