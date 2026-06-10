// cards/listagens
import { useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext"; // Ajuste o caminho se necessário

function DashboardCard({ children, title, style }) {
  const { settings } = useContext(ThemeContext);

  const isDark = settings.theme === "dark";

  return (
    <div
      style={{
        // Modo Escuro: Cinza mais claro (#282a36) | Modo Claro: Branco
        background: isDark ? "#282a36" : "#ffffff",
        borderRadius: "12px",
        padding: "20px",
        marginBottom: "15px",
        // Borda sutil no modo escuro para dar ainda mais separação
        border: isDark ? "1px solid #3d4155" : "1px solid #e2e8f0",
        boxShadow: isDark ? "0 4px 12px rgba(0,0,0,0.25)" : "0 2px 8px rgba(0,0,0,0.06)",
        color: isDark ? "#f3f4f6" : "#333333",
        transition: "all 0.3s ease",
        ...style 
      }}
    >
      {title && <h3 style={{ marginTop: 0, marginBottom: "12px", color: isDark ? "#ffffff" : "#1a1a1a" }}>{title}</h3>}
      {children}
    </div>
  );
}

export default DashboardCard;