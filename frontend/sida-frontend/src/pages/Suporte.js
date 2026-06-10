import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import PageContainer from "../components/layout/PageContainer";
import Header from "../components/layout/Header";

function Suporte() {
  const { settings } = useContext(ThemeContext);
  const isDark = settings.theme === "dark";

  // Aplicação da paleta de cores aprovada (Hierarquia de Cinzas no Dark)
  const cardEquipeStyle = {
    background: isDark ? "#1c1d21" : "white",
    borderRadius: "16px",
    padding: "20px",
    marginBottom: "15px",
    boxShadow: isDark ? "0 4px 15px rgba(0,0,0,0.3)" : "0 2px 10px rgba(0,0,0,0.05)",
    border: isDark ? "1px solid #2d3139" : "none",
    display: "flex",
    gap: "15px",
    alignItems: "center",
    color: isDark ? "#f3f4f6" : "#333",
    transition: "all 0.3s ease"
  };

  const avatarStyle = {
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    backgroundColor: "#2d5a4c", // Mantém a identidade verde
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "20px"
  };

  return (
    <PageContainer>
      <Header />

      <div style={{ maxWidth: "600px", margin: "20px auto", padding: "0 15px" }}>
        
        {/* Card Principal */}
        <div style={{ 
          background: isDark ? "#1c1d21" : "white", 
          borderRadius: "20px", 
          padding: "25px", 
          marginBottom: "20px", 
          boxShadow: isDark ? "0 4px 20px rgba(0,0,0,0.4)" : "0 2px 12px rgba(0,0,0,0.06)",
          border: isDark ? "1px solid #2d3139" : "none",
          transition: "all 0.3s ease"
        }}>
          <h2 style={{ margin: "0 0 10px 0", fontSize: "24px", fontWeight: "bold", color: isDark ? "#ffffff" : "#111" }}>Central de Suporte</h2>
          <p style={{ margin: 0, color: isDark ? "#9ca3af" : "#666", fontSize: "14px", lineHeight: "1.5" }}>
            Entre em contato com nossa equipe para suporte técnico, dúvidas sobre o sistema ou assistência com suas operações fluviais.
          </p>

          {/* Card Horário (Contraste interno ajustado de acordo com o tema) */}
          <div style={{ 
            background: isDark ? "#282a36" : "#edf4fe", 
            borderLeft: "4px solid #3b82f6", 
            borderRadius: "12px", 
            padding: "15px", 
            marginTop: "20px",
            borderTop: isDark ? "1px solid #3d4155" : "none",
            borderRight: isDark ? "1px solid #3d4155" : "none",
            borderBottom: isDark ? "1px solid #3d4155" : "none"
          }}>
            <h4 style={{ margin: "0 0 6px 0", color: isDark ? "#93c5fd" : "#1e40af", fontSize: "14px", fontWeight: "bold" }}>ℹ️ Horário de Atendimento</h4>
            <p style={{ margin: "2px 0", fontSize: "13px", color: isDark ? "#e2e8f0" : "#1e40af" }}>Seg-Sex: 08:00-18:00</p>
            <p style={{ margin: "2px 0", fontSize: "13px", color: isDark ? "#e2e8f0" : "#1e40af" }}>Sáb: 08:00-12:00</p>
            <p style={{ margin: "6px 0 0 0", fontSize: "13px", fontWeight: "bold", color: isDark ? "#60a5fa" : "#1e40af" }}>Emergências 24h: (92) 99999-9999</p>
          </div>
        </div>

        {/* Cards Equipe */}
        <div style={cardEquipeStyle}>
          <div style={avatarStyle}>👤</div>
          <div>
            <h3 style={{ margin: "0", fontSize: "16px", fontWeight: "bold", color: isDark ? "#ffffff" : "inherit" }}>Administrador do Sistema</h3>
            <p style={{ margin: "0 0 5px 0", fontSize: "13px", color: isDark ? "#9ca3af" : "#666" }}>Gerente Geral - SID-A</p>
            <p style={{ margin: "2px 0", fontSize: "13px" }}>✉️ admin@sida.com.br</p>
            <p style={{ margin: "2px 0", fontSize: "13px" }}>📞 +55 (92) 98765-4321</p>
          </div>
        </div>

        <div style={cardEquipeStyle}>
          <div style={avatarStyle}>👤</div>
          <div>
            <h3 style={{ margin: "0", fontSize: "16px", fontWeight: "bold", color: isDark ? "#ffffff" : "inherit" }}>João Silva</h3>
            <p style={{ margin: "0 0 5px 0", fontSize: "13px", color: isDark ? "#9ca3af" : "#666" }}>Coordenador de Manutenção</p>
            <p style={{ margin: "2px 0", fontSize: "13px" }}>✉️ joao.silva@sida.com.br</p>
            <p style={{ margin: "2px 0", fontSize: "13px" }}>📞 +55 (92) 98123-4567</p>
          </div>
        </div>

        <div style={cardEquipeStyle}>
          <div style={avatarStyle}>👤</div>
          <div>
            <h3 style={{ margin: "0", fontSize: "16px", fontWeight: "bold", color: isDark ? "#ffffff" : "inherit" }}>Maria Santos</h3>
            <p style={{ margin: "0 0 5px 0", fontSize: "13px", color: isDark ? "#9ca3af" : "#666" }}>Suporte Técnico</p>
            <p style={{ margin: "2px 0", fontSize: "13px" }}>✉️ maria.santos@sida.com.br</p>
            <p style={{ margin: "2px 0", fontSize: "13px" }}>📞 +55 (92) 98234-5678</p>
          </div>
        </div>

        <div style={cardEquipeStyle}>
          <div style={avatarStyle}>👤</div>
          <div>
            <h3 style={{ margin: "0", fontSize: "16px", fontWeight: "bold", color: isDark ? "#ffffff" : "inherit" }}>Pedro Costa</h3>
            <p style={{ margin: "0 0 5px 0", fontSize: "13px", color: isDark ? "#9ca3af" : "#666" }}>Engenheiro de Sistemas</p>
            <p style={{ margin: "2px 0", fontSize: "13px" }}>✉️ pedro.costa@sida.com.br</p>
            <p style={{ margin: "2px 0", fontSize: "13px" }}>📞 +55 (92) 98345-6789</p>
          </div>
        </div>

      </div>
    </PageContainer>
  );
}

export default Suporte;