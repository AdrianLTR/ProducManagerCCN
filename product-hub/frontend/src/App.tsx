import { useEffect } from "react";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { KpiDetail } from "./pages/KpiDetail";
import { Validator } from "./pages/Validator";
import { WorkProducts } from "./pages/WorkProducts";
import { useStore } from "./store/useStore";

export function App() {
  const { page, theme, loadFromServer } = useStore();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    void loadFromServer();
  }, [loadFromServer]);

  return (
    <Layout>
      {page === "dashboard" ? <Dashboard /> : null}
      {page === "kpi" ? <KpiDetail /> : null}
      {page === "validator" ? <Validator /> : null}
      {page === "work" ? <WorkProducts /> : null}
    </Layout>
  );
}
