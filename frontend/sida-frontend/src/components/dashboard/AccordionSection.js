/*Viagens
Usuários
Embarcações
Encomendas
*/
import { useState, useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext"; // Ajuste o caminho se necessário

function AccordionSection({ title, children }) {
  const [open, setOpen] = useState(false);
  const { theme } = useContext(ThemeContext);

  const isDark = theme === "dark";

  return (
    <div
      style={{
        // Modo Escuro: Grafite Médio (#1c1d21) | Modo Claro: Branco
        background: isDark ? "#1c1d21" : "white",
        borderRadius: "16px",
        marginBottom: "16px",
        overflow: "hidden",
        boxShadow: isDark ? "0 4px 20px rgba(0,0,0,0.4)" : "0 2px 10px rgba(0,0,0,0.08)",
        color: isDark ? "#ffffff" : "#000000",
        transition: "all 0.3s ease",
        border: isDark ? "1px solid #2d3139" : "none"
      }}
    >
      <div
        onClick={() => setOpen(!open)}
        style={{
          padding: "18px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "pointer",
          fontWeight: "600",
          // Linha divisória interna adaptada
          borderBottom: open
            ? (isDark ? "1px solid #2d3139" : "1px solid #eee")
            : "none",
          transition: "border-bottom 0.2s ease"
        }}
      >
        <span>{title}</span>

        <span style={{ color: isDark ? "#9ca3af" : "inherit" }}>
          {open ? "▲" : "▼"}
        </span>
      </div>

      {open && (
        <div
          style={{
            padding: "20px",
            // Um fundo ligeiramente diferente para a área aberta no dark
            background: isDark ? "#141519" : "transparent"
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export default AccordionSection;