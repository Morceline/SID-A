import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

import DashboardAdmin from './dashboards/DashboardAdmin'; 
import DashboardBarqueiro from './dashboards/DashboardBarqueiro'; import DashboardCliente from './dashboards/DashboardCliente';

function Dashboard() {

  const { auth } = useContext(AuthContext);

  if (!auth) {
    return <p>Carregando...</p>;
  }

  switch (auth.role) {

    case "cliente":
      return <DashboardCliente />;

    case "barqueiro":
      return <DashboardBarqueiro />;

    case "admin":
      return <DashboardAdmin />;

    default:
      return <p>Perfil inválido</p>;
  }
}

export default Dashboard;



