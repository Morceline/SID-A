import React, { useContext } from "react";
import { useLocation } from "react-router-dom";
import { AuthContext, normalizeRole } from "../context/AuthContext";
import DashboardAdmin from "./dashboards/DashboardAdmin";
import DashboardBarqueiro from "./dashboards/DashboardBarqueiro";
import DashboardBase from "./dashboards/DashboardBase";
import DashboardCliente from "./dashboards/DashboardCliente";

function Dashboard() {
  const { auth } = useContext(AuthContext);
  const location = useLocation();
  const currentRole = normalizeRole(auth?.role);
  const previewRole = new URLSearchParams(location.search).get("perfil");
  // Preview de role para testes: /dashboard?perfil=admin
  // Aqui a prévia vale mesmo sem a role real ser admin.
  const role = previewRole ? normalizeRole(previewRole) : currentRole;

  // debug
  console.log("auth.role:", auth?.role, "previewRole:", previewRole, "final role:", role);

  if (!role) return <DashboardBase />;

  switch (role) {
    case "admin":
      return <DashboardAdmin />;
    case "barqueiro":
      return <DashboardBarqueiro />;
    case "cliente":
    case "varejista":
      return <DashboardCliente />;
    case "usuarioBase":
    default:
      return <DashboardBase />;
  }
}


export default Dashboard;
