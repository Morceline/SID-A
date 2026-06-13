/* padronizar:
margem,
largura,
responsividade
*/
import { useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";

import bgAmazonia from "../../assets/backgrounds/bg-amazonia.png";
import bgFloresta from "../../assets/backgrounds/bg-floresta.png";
import bgOceano from "../../assets/backgrounds/bg-oceano.png";

function PageContainer({
  children,
  useBackground = false
}) {

  const { settings } = useContext(ThemeContext);

  const background = settings.background;

  const backgrounds = {
    amazonia: bgAmazonia,
    floresta: bgFloresta,
    oceano: bgOceano
  };

  return (
    <div
      style={{
        minHeight: "100vh",

        // useBackground falso -> usar background do theme (modo dark/light) via variáveis CSS
        background: useBackground
          ? `url(${backgrounds[background]}) center/cover`
          : "var(--color-bg)",
        padding: "clamp(12px, 4vw, 30px)",
        transition: "background 0.3s ease, color 0.3s ease"
      }}
    >
      {children}
    </div>
  );
}

export default PageContainer;