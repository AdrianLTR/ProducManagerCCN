import { BarChart3, BriefcaseBusiness, CheckCircle2, Moon, Search, Sun, Upload } from "lucide-react";
import { useRef } from "react";
import type { ComponentType, ReactNode } from "react";
import { useStore } from "../store/useStore";
import type { PageName } from "../types";

const nav: Array<{ page: PageName; label: string; icon: ComponentType<{ size?: number }> }> = [
  { page: "dashboard", label: "Dashboard", icon: BarChart3 },
  { page: "kpi", label: "KPI Detail", icon: Search },
  { page: "validator", label: "Validator", icon: CheckCircle2 },
  { page: "work", label: "Trabajar Productos", icon: BriefcaseBusiness }
];

export function Layout({ children }: { children: ReactNode }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { page, setPage, fileName, total, upload, loading, theme, toggleTheme } = useStore();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">PRODUCT HUB</div>
        <nav className="nav">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.page} className={page === item.page ? "active" : ""} onClick={() => setPage(item.page)}>
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <button className="upload" onClick={() => inputRef.current?.click()} disabled={loading}>
          <Upload size={18} />
          <span>{loading ? "Cargando..." : "Subir Excel"}</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <div className="fileBox">
          <span>{fileName || "Sin archivo cargado"}</span>
          <strong>{total.toLocaleString()} productos</strong>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div>
            <span className="eyebrow">Catalogo eCommerce</span>
            <h1>{nav.find((item) => item.page === page)?.label}</h1>
          </div>
          <button className="iconButton" onClick={toggleTheme} aria-label="Cambiar tema">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}
