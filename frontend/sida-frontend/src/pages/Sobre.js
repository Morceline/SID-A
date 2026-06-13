import React, { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import PageContainer from "../components/layout/PageContainer";
import Header from "../components/layout/Header";

function Sobre() {
  const { settings } = useContext(ThemeContext);
  const isDark = settings.theme === "dark";

  // Estilo das caixas translúcidas com tom claro ou escuro dependendo do tema
  const sectionStyle = {
    background: isDark ? "rgba(20, 22, 26, 0.65)" : "rgba(255, 255, 255, 0.65)",
    backdropFilter: "blur(15px)", 
    WebkitBackdropFilter: "blur(15px)",
    borderRadius: "20px",
    padding: "24px",
    marginBottom: "20px",
    border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid rgba(255, 255, 255, 0.4)",
    // Cor do texto dinâmica: branco no dark e cinza escuro no light para leitura perfeita
    color: isDark ? "#f3f4f6" : "#1e293b", 
    boxShadow: isDark ? "0 8px 32px 0 rgba(0, 0, 0, 0.37)" : "0 8px 32px 0 rgba(0, 0, 0, 0.08)",
    transition: "all 0.3s ease"
  };

  // Tags das tecnologias adaptadas ao tom da caixa
  const tagStyle = {
    display: "inline-block",
    padding: "6px 14px",
    borderRadius: "20px",
    background: isDark ? "rgba(45, 90, 76, 0.4)" : "rgba(45, 90, 76, 0.15)",
    color: isDark ? "#e8f5e9" : "#1b4332",
    fontSize: "0.9em",
    fontWeight: "bold",
    margin: "5px",
    border: isDark ? "1px solid rgba(255,255,255,0.05)" : "1px solid rgba(45,90,76,0.2)"
  };

  const subtituloStyle = {
    fontWeight: "600", 
    fontSize: "1.2em", 
    color: isDark ? "#a3b19b" : "#2d5a4c", 
    margin: 0
  };

  const linhaDestaqueStyle = {
    width: "60px", 
    height: "4px", 
    background: isDark ? "rgba(255, 255, 255, 0.3)" : "#2d5a4c", 
    margin: "20px auto 0 auto", 
    borderRadius: "2px"
  };

  const bordaEquipeStyle = {
    paddingLeft: "10px", 
    borderLeft: isDark ? "3px solid rgba(255,255,255,0.3)" : "3px solid #2d5a4c"
  };

  return (
    <PageContainer useBackground={true}>
      <Header />
      <div style={{ maxWidth: "650px", margin: "40px auto", padding: "0 15px", boxSizing: "border-box" }}>
        
        {/* Card Principal - Título do Projeto */}
        <div style={{ ...sectionStyle, textAlign: "center", padding: "40px 24px" }}>
          <h1 style={{ margin: "0 0 10px 0", fontSize: "2.5em", letterSpacing: "2px" }}>SID-A</h1>
          <p style={subtituloStyle}>
            Sistema Integrado de Distribuição Aquaviária
          </p>
          <div style={linhaDestaqueStyle}></div>
        </div>
        
        {/* Card do Objetivo */}
        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 12px 0", display: "flex", alignItems: "center", gap: "10px" }}>
            <span>🎯</span> Objetivo do Sistema
          </h3>
          <p style={{ lineHeight: "1.6", margin: 0, fontSize: "1.05em", opacity: 0.95 }}>
            Desenvolvido para modernizar e gerenciar com precisão rotas logísticas e viagens fluviais na Região Amazônica. 
            O sistema centraliza o monitoramento de embarcações, o rastreamento em tempo real de encomendas, o controle de usuários 
            e a emissão rápida de relatórios gerenciais estruturados.
          </p>
        </div>

        {/* Card das Tecnologias */}
        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 15px 0", display: "flex", alignItems: "center", gap: "10px" }}>
            <span>🚀</span> Tecnologia de Ponta
          </h3>
          <p style={{ fontSize: "0.95em", margin: "0 0 15px 0", opacity: 0.85 }}>
            Arquitetura robusta construída com ferramentas modernas de desenvolvimento:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", margin: "-5px" }}>
            <span style={tagStyle}>⚛️ React</span>
            <span style={tagStyle}>⚡ FastAPI (Python)</span>
            <span style={tagStyle}>🐘 PostgreSQL</span>
            <span style={tagStyle}>🔑 JWT Auth</span>
            <span style={tagStyle}>🐋 Docker</span>
            <span style={tagStyle}>🔌 WebSockets</span>
          </div>
        </div>

        {/* Card da Equipe */}
        <div style={sectionStyle}>
          <h3 style={{ margin: "0 0 12px 0", display: "flex", alignItems: "center", gap: "10px" }}>
            <span>👥</span> Equipe de Desenvolvimento
          </h3>
          <p style={{ lineHeight: "1.6", margin: "0 0 15px 0", opacity: 0.95 }}>
            O SID-A é projetado e mantido por desenvolvedores comprometidos com a inovação logística regional.
          </p>
          <div style={bordaEquipeStyle}>
            <p style={{ margin: "6px 0", fontSize: "0.95em" }}><strong>Membro 1</strong> — Frontend & UX Design</p>
            <p style={{ margin: "6px 0", fontSize: "0.95em" }}><strong>Membro 2</strong> — Backend & Arquitetura de APIs</p>
            <p style={{ margin: "6px 0", fontSize: "0.95em" }}><strong>Membro 3</strong> — Banco de Dados & DevOps</p>
          </div>
        </div>

      </div>
    </PageContainer>
  );
}

export default Sobre;


