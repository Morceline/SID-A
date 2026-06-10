/* tema,
fundo,
talvez idioma.
*/
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import PageContainer from "../components/layout/PageContainer";
import Header from "../components/layout/Header"; 
import { Link } from "react-router-dom";



function Configuracoes() {
  const { settings, setSettings } = useContext(ThemeContext);
  const isDark = settings.theme === "dark";

  const containerStyle = {
    background: "var(--color-surface)",
    borderRadius: "16px",
    padding: "16px 20px",
    marginBottom: "20px",
    boxShadow: isDark ? "0 4px 20px rgba(0,0,0,0.4)" : "0 2px 10px rgba(0,0,0,0.05)",
    transition: "all 0.3s ease"
  };

  const itemStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 0",
    borderBottom: isDark ? "1px solid #2d2d2d" : "1px solid #f0f0f0",
    color: isDark ? "#f3f4f6" : "#333", 
    transition: "all 0.3s ease"
  };

  const subTextoStyle = {
    color: isDark ? "#9ca3af" : "#666",
    transition: "all 0.3s ease"
  };

  const obterBotaoFundoStyle = (nomeFundo) => {
    const estaSelecionado = settings.background === nomeFundo;
    return {
      padding: "8px 14px",
      borderRadius: "8px",
      border: estaSelecionado ? "2px solid #2d5a4c" : isDark ? "1px solid #444" : "1px solid #ccc",
      background: estaSelecionado ? (isDark ? "#2d5a4c33" : "#2d5a4c15") : isDark ? "#2a2a2a" : "#f9f9f9",
      color: estaSelecionado ? "#2d5a4c" : isDark ? "white" : "#333",
      cursor: "pointer",
      fontWeight: estaSelecionado ? "bold" : "500",
      transition: "all 0.2s ease",
      transform: estaSelecionado ? "scale(1.02)" : "scale(1)"
    };
  };

  const RenderSwitch = ({ ativo, aoClicar }) => (
    <button
      type="button"
      onClick={aoClicar}
      style={{
        width: "44px",
        height: "24px",
        background: ativo ? "#2d5a4c" : "#ccc",
        borderRadius: "12px",
        cursor: "pointer",
        border: "none",
        position: "relative",
        padding: 0,
        transition: "background-color 0.3s ease",
        display: "flex",
        alignItems: "center"
      }}
    >
      <div
        style={{
          width: "18px",
          height: "18px",
          background: "white",
          borderRadius: "50%",
          position: "absolute",
          left: ativo ? "22px" : "4px",
          transition: "left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)"
        }}
      />
    </button>
  );

  return (
    <PageContainer>
      <Header />

      <div style={{ maxWidth: "600px", margin: "20px auto", padding: "0 15px" }}>
        
        {/* Bloco Notificações */}
        <div style={containerStyle}>
          <h3 style={{ margin: "0 0 10px 0", color: isDark ? "#fff" : "#1a1a1a", fontSize: "16px" }}>🔔 Notificações</h3>
          
          <div style={itemStyle}>
            <div><strong>Notificações Push</strong><br/><small style={subTextoStyle}>Receber notificações no dispositivo</small></div>
            <RenderSwitch 
              ativo={settings.push} 
              aoClicar={() => setSettings({ ...settings, push: !settings.push })} 
            />
          </div>
          
          <div style={itemStyle}>
            <div><strong>Notificações por Email</strong><br/><small style={subTextoStyle}>Receber atualização por email</small></div>
            <RenderSwitch 
              ativo={settings.email} 
              aoClicar={() => setSettings({ ...settings, email: !settings.email })} 
            />
          </div>
          
          <div style={itemStyle}>
            <div><strong>Som</strong><br/><small style={subTextoStyle}>Reproduzir som nas notificações</small></div>
            <RenderSwitch 
              ativo={settings.sound} 
              aoClicar={() => setSettings({ ...settings, sound: !settings.sound })} 
            />
          </div>
        </div>

        {/* Bloco Preferências */}
        <div style={containerStyle}>
          <h3 style={{ margin: "0 0 10px 0", color: isDark ? "#fff" : "#1a1a1a", fontSize: "16px" }}>⚙️ Preferências</h3>
          
          <div style={itemStyle}>
            <div><strong>Modo Escuro</strong><br/><small style={subTextoStyle}>Ativar tema escuro</small></div>
            <RenderSwitch 
              ativo={isDark} 
              aoClicar={() => setSettings({ ...settings, theme: isDark ? "light" : "dark" })} 
            />
          </div>

          <div style={itemStyle}>
            <div><strong>Localização (GPS)</strong><br/><small style={subTextoStyle}>Permitir acesso à localização</small></div>
            <RenderSwitch 
              ativo={settings.gps} 
              aoClicar={() => setSettings({ ...settings, gps: !settings.gps })} 
            />
          </div>

          <div style={{ marginTop: "15px" }}>
            <h4 style={{ margin: "0 0 10px 0", color: isDark ? "#fff" : "#333" }}>Plano de Fundo</h4>
            <div style={{ display: "flex", gap: "10px" }}>
              <button style={obterBotaoFundoStyle("amazonia")} onClick={() => setSettings({ ...settings, background: "amazonia" })}>Amazônia</button>
              <button style={obterBotaoFundoStyle("floresta")} onClick={() => setSettings({ ...settings, background: "floresta" })}>Floresta</button>
              <button style={obterBotaoFundoStyle("oceano")} onClick={() => setSettings({ ...settings, background: "oceano" })}>Oceano</button>
            </div>
          </div>
        </div>

        {/* Links Legais */}
        <div style={containerStyle}>
          <Link to="/sobre" style={{ textDecoration: "none", color: "inherit" }}>
            <div style={itemStyle}>
              <div><strong>Sobre</strong><br/><small style={subTextoStyle}>Versão 1.0.0</small></div>
              <span style={{ color: isDark ? "#9ca3af" : "#666" }}>&gt;</span>
            </div>
          </Link>
          
          <Link to="/termos" style={{ textDecoration: "none", color: "inherit" }}>
            <div style={itemStyle}>
              <div><strong>Termos de Uso</strong><br/><small style={subTextoStyle}>Políticas e condições</small></div>
              <span style={{ color: isDark ? "#9ca3af" : "#666" }}>&gt;</span>
            </div>
          </Link>

          <Link to="/privacidade" style={{ textDecoration: "none", color: "inherit" }}>
            <div style={itemStyle}>
              <div><strong>Privacidade</strong><br/><small style={subTextoStyle}>Como usamos seus dados</small></div>
              <span style={{ color: isDark ? "#9ca3af" : "#666" }}>&gt;</span>
            </div>
          </Link>
        </div>

      </div>
    </PageContainer>
  );
}

export default Configuracoes;