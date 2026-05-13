import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { exportWorked, fetchStats } from "../lib/api";
import { useStore } from "../store/useStore";
import { StatCard } from "../components/StatCard";

interface Stats {
  kpis: {
    total: number;
    sinFamilia: number;
    sinFamiliaPct: number;
    sinCategoria: number;
    sinCategoriaPct: number;
    completos: number;
    completosPct: number;
    marcasUnicas: number;
    conPrecioPct: number;
  };
  estadoSL: Array<{ name: string; count: number }>;
  completitud: Array<{ name: string; pct: number }>;
  topGruposSinFamilia: Array<{ name: string; count: number; pct: number }>;
  topGruposSinCategoria: Array<{ name: string; count: number; pct: number }>;
  topMarcas: Array<{ name: string; count: number }>;
  coberturaPrecio: Array<{ name: string; count: number; pct: number }>;
}

export function Dashboard() {
  const { db, setPage } = useStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [formato, setFormato] = useState("");
  const [website, setWebsite] = useState("");

  useEffect(() => {
    void fetchStats<Stats>().then(setStats);
  }, [db.length]);

  const filteredCount = useMemo(
    () => db.filter((row) => row.formato.toLowerCase().includes(formato.toLowerCase()) && row.website.toLowerCase().includes(website.toLowerCase())).length,
    [db, formato, website]
  );

  if (!stats) return <section className="emptyState">Sube un Excel para comenzar.</section>;

  return (
    <div className="content">
      <section className="toolbar">
        <input placeholder="Buscar Formato" value={formato} onChange={(event) => setFormato(event.target.value)} />
        <input placeholder="Buscar Website" value={website} onChange={(event) => setWebsite(event.target.value)} />
        <button className="ghost" onClick={() => { setFormato(""); setWebsite(""); }}>Resetear filtros</button>
        <button onClick={() => void exportWorked()}>Exportar trabajados</button>
        <span className="counter">{filteredCount.toLocaleString()} visibles</span>
      </section>

      <section className="statsGrid">
        <StatCard label="Total Productos" value={stats.kpis.total.toLocaleString()} />
        <StatCard label="Sin Familia" value={`${stats.kpis.sinFamiliaPct}%`} note={`${stats.kpis.sinFamilia} productos`} onClick={() => setPage("kpi")} />
        <StatCard label="Sin Cat. eCommerce" value={`${stats.kpis.sinCategoriaPct}%`} note={`${stats.kpis.sinCategoria} productos`} onClick={() => setPage("kpi")} />
        <StatCard label="Completos" value={`${stats.kpis.completosPct}%`} note={`${stats.kpis.completos} productos`} />
        <StatCard label="Marcas unicas" value={stats.kpis.marcasUnicas} />
        <StatCard label="Con Precio" value={`${stats.kpis.conPrecioPct}%`} />
      </section>

      <section className="grid2">
        <Chart title="Estado SL" data={stats.estadoSL} dataKey="count" />
        <Chart title="Completitud de Campos" data={stats.completitud} dataKey="pct" suffix="%" />
        <List title="Top Grupos sin Familia" rows={stats.topGruposSinFamilia} />
        <List title="Top Grupos sin Categoria" rows={stats.topGruposSinCategoria} />
        <List title="Top Marcas" rows={stats.topMarcas.map((row) => ({ ...row, pct: 0 }))} />
        <List title="Cobertura Precio Regular" rows={stats.coberturaPrecio} />
      </section>
    </div>
  );
}

function Chart({ title, data, dataKey, suffix = "" }: { title: string; data: Array<Record<string, string | number>>; dataKey: string; suffix?: string }) {
  return (
    <article className="panel">
      <h2>{title}</h2>
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
          <XAxis type="number" hide />
          <YAxis dataKey="name" type="category" width={120} tick={{ fill: "var(--text2)", fontSize: 12 }} />
          <Tooltip formatter={(value) => `${value}${suffix}`} />
          <Bar dataKey={dataKey} fill="var(--teal)" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </article>
  );
}

function List({ title, rows }: { title: string; rows: Array<{ name: string; count: number; pct: number }> }) {
  return (
    <article className="panel">
      <h2>{title}</h2>
      <div className="rankList">
        {rows.map((row) => (
          <div key={row.name}>
            <div className="rankMeta"><span>{row.name}</span><strong>{row.pct ? `${row.pct}%` : row.count}</strong></div>
            <div className="bar"><i style={{ width: `${Math.max(row.pct, Math.min(row.count, 100))}%` }} /></div>
          </div>
        ))}
      </div>
    </article>
  );
}
