import React, { useContext } from "react";
import { FaCog, FaHome, FaInfoCircle, FaQuestionCircle, FaSignOutAlt, FaUser } from "react-icons/fa";

// Cabeçalho/topbar do app (menu + logout).
// Monta os links a partir de navItems e marca o ativo pelo path atual.

import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";


const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: FaHome },
  { to: "/perfil", label: "Perfil", icon: FaUser },
  { to: "/configuracoes", label: "Configurações", icon: FaCog },
  { to: "/suporte", label: "Suporte", icon: FaQuestionCircle },
  { to: "/sobre", label: "Sobre", icon: FaInfoCircle },
];

function Header() {
  const { logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();


  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="app-header">
      <Link to="/dashboard" className="app-header__brand" aria-label="Voltar ao dashboard">
        SID-A
      </Link>

      <nav className="app-header__nav" aria-label="Navegação principal">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.to;

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`app-header__icon ${active ? "is-active" : ""}`}
              title={item.label}
              aria-label={item.label}
            >
              <Icon />
            </Link>
          );
        })}



        <button
          type="button"
          className="app-header__icon app-header__icon--danger"
          onClick={handleLogout}
          title="Sair"
          aria-label="Sair"
        >
          <FaSignOutAlt />
        </button>
      </nav>
    </header>
  );
}

export default Header;
