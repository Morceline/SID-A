import React, { useContext } from "react";
import PageContainer from "../components/layout/PageContainer";
import Header from "../components/layout/Header";

// Página estática de Privacidade/LGPD.
// Faz só ajustes visuais via ThemeContext (dark/light).
// Sem chamadas de API.

// Contexto de tema (light/dark) para ajustar cores do conteúdo
import { ThemeContext } from "../context/ThemeContext";

/**
 * Página Privacidade
 *
 * Conteúdo informativo sobre segurança da informação e diretrizes LGPD.
 * O layout utiliza estilos inline (apenas para manter o comportamento atual),
 * mas a lógica é simples: lê settings.theme para ajustar paleta no dark/light.
 */
function Privacidade() {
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
          <h1 style={{ margin: "0 0 10px 0", fontSize: "2.5em", letterSpacing: "1px" }}>Privacidade</h1>
          <p style={{ fontWeight: "600", color: isDark ? "#a3b19b" : "#2d5a4c", margin: 0 }}>
            Segurança da informação e LGPD no SID-A
          </p>
        </div>
        
        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 10px 0" }}>📊 Dados Coletados</h3>
          <p style={{ lineHeight: "1.6", margin: 0, opacity: 0.95 }}>
            Coletamos nomes, credenciais corporativas e dados telemétricos de posicionamento geográfico de embarcações para traçar caminhos logísticos em tempo real.
          </p>
        </div>

        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 10px 0" }}>🔑 Autenticação</h3>
          <p style={{ lineHeight: "1.6", margin: 0, opacity: 0.95 }}>
            Todas as sessões operam sob criptografia baseada em tokens JSON Web Tokens (JWT). Os dados críticos são protegidos contra leitura não autorizada.
          </p>
        </div>

        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 10px 0" }}>🍪 Cookies e localStorage</h3>
          <p style={{ lineHeight: "1.6", margin: 0, opacity: 0.95 }}>
            O armazenamento persistente (`localStorage`) retém apenas as configurações estéticas escolhidas pelo usuário (como temas e filtros) sem rastreamento comportamental fora do escopo do sistema.
          </p>
        </div>

        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 10px 0" }}>🔒 Segurança</h3>
          <p style={{ lineHeight: "1.6", margin: 0, opacity: 0.95 }}>
            Utilizamos protocolos de transporte criptografados HTTPS e WSS (WebSockets protegidos) para certificar o tráfego íntegro de dados de ponta a ponta.
          </p>
        </div>

      </div>
    </PageContainer>
  );
}

export default Privacidade;