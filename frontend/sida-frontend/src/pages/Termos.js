import React, { useContext } from "react";
import PageContainer from "../components/layout/PageContainer";
import Header from "../components/layout/Header";

// Página estática de Termos de Uso.
// Usa ThemeContext pra ajustar o estilo (dark/light).
// Não tem request pra API; é só render de conteúdo.

// Contexto de tema (light/dark) usado para ajustar cores do conteúdo
import { ThemeContext } from "../context/ThemeContext";

/**
 * Página Termos de Uso
 *
 * Observação:
 * - Esta página usa estilos inline para manter o layout atual.
 * - O objetivo aqui é apenas documentar o propósito e a lógica (dark/light).
 */
function Termos() {
  const { settings } = useContext(ThemeContext);
  const isDark = settings.theme === "dark";


  const sectionStyle = {
    background: isDark ? "rgba(20, 22, 26, 0.65)" : "rgba(255, 255, 255, 0.65)",
    backdropFilter: "blur(15px)", 
    WebkitBackdropFilter: "blur(15px)",
    borderRadius: "20px",
    padding: "24px",
    marginBottom: "20px",
    border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid rgba(255, 255, 255, 0.4)",
    color: isDark ? "#f3f4f6" : "#1e293b", 
    boxShadow: isDark ? "0 8px 32px 0 rgba(0, 0, 0, 0.37)" : "0 8px 32px 0 rgba(0, 0, 0, 0.08)",
    transition: "all 0.3s ease"
  };

  return (
    <PageContainer useBackground={true}>
      <Header />
      <div style={{ maxWidth: "650px", margin: "40px auto", padding: "0 15px", boxSizing: "border-box" }}>
        
        <div style={{ ...sectionStyle, textAlign: "center", padding: "40px 24px" }}>
          <h1 style={{ margin: "0 0 10px 0", fontSize: "2.5em", letterSpacing: "1px" }}>Termos de Uso</h1>
          <p style={{ fontWeight: "600", color: isDark ? "#a3b19b" : "#2d5a4c", margin: 0 }}>
            Regras de utilização do ecossistema SID-A
          </p>
        </div>
        
        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 10px 0" }}>🎯 Finalidade do Sistema</h3>
          <p style={{ lineHeight: "1.6", margin: 0, opacity: 0.95 }}>
            O SID-A gerencia rotas logísticas fluviais na Região Amazônica, unificando dados operacionais de monitoramento e emissão de relatórios gerenciais estruturados.
          </p>
        </div>

        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 10px 0" }}>👥 Responsabilidade dos Usuários</h3>
          <p style={{ lineHeight: "1.6", margin: 0, opacity: 0.95 }}>
            Cada operador é integralmente responsável pelo sigilo de suas credenciais de acesso corporativo e pela acurácia dos dados de telemetria inseridos.
          </p>
        </div>

        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 10px 0" }}>💻 Uso da Plataforma</h3>
          <p style={{ lineHeight: "1.6", margin: 0, opacity: 0.95 }}>
            A plataforma deve ser utilizada estritamente para fins de coordenação logística, sendo vedada qualquer tentativa de subversão de dados ou ataques direcionados.
          </p>
        </div>

        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 10px 0" }}>⚠️ Limitação de Responsabilidade</h3>
          <p style={{ lineHeight: "1.6", margin: 0, opacity: 0.95 }}>
            O ecossistema depende de canais terceiros de telecomunicação (satélites/redes celulares). Instabilidades externas de conexão não geram quebra contratual de nível de serviço.
          </p>
        </div>

      </div>
    </PageContainer>
  );
}

export default Termos;