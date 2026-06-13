import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext, normalizeRole } from "../context/AuthContext";

function PrivateRoute({ children, allowedRoles }) {
  const { auth, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <div className="route-loading">
        <span>Carregando...</span>
      </div>
    );
  }

  if (!auth?.token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles?.length) {
    const currentRole = normalizeRole(auth.role);
    const allowed = allowedRoles.map(normalizeRole);

    if (!allowed.includes(currentRole)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}

export default PrivateRoute;
