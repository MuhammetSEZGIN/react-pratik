import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./locales/i18n";
import "./assets/styles.css";
import Layout from "./components/layout/Layout";
import Dashboard from "./features/bike/Dashboard";
import { Appearance } from "./themes/appearance";
import type { Theme } from "./themes/appearance";

function App() {
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem("bisiklet-agi-theme") === "dark" ? "dark" : "light",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("bisiklet-agi-theme", theme);
  }, [theme]);

  return (
    <Appearance.Provider
      value={{
        theme,
        toggleTheme: () =>
          setTheme((value) => (value === "light" ? "dark" : "light")),
      }}
    >
      <Layout>
        <Dashboard />
      </Layout>
    </Appearance.Provider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
