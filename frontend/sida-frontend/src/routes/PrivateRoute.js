import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function PrivateRoute({ children }) {

  const { auth, loading } = useContext(AuthContext);

  if (loading) {
    return <p>Carregando...</p>;
  }

  // NÃO autenticado
  if (!auth) {
    return <Navigate to="/login" />;
  }

  // autenticado
  return children;
}

export default PrivateRoute;

