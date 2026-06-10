/* tema,
background,
modo claro/escuro
*/
import { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

const defaultSettings = {
  theme: 'light',
  background: 'amazonia',
  push: true,
  email: true,
  sound: true,
  gps: true,
};

export function ThemeProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('settings', JSON.stringify(settings));

    document.body.classList.remove('light', 'dark');
    document.body.classList.add(settings.theme);
    document.body.setAttribute('data-theme', settings.theme);
  }, [settings]);

  return (
    <ThemeContext.Provider value={{ settings, setSettings }}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;