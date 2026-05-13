import { useMemo, useState } from "react";
import { Download, Wand2 } from "lucide-react";
import { FormatFilter } from "../components/FormatFilter";
import { exportWorked } from "../lib/api";
import { isEmpty } from "../lib/empty";
import { getSuggestions } from "../lib/suggestionService";
import { useStore } from "../store/useStore";
import type { MissingType, Product } from "../types";

export function WorkProducts() {
  const { db, selFmts, setWData } = useStore();
  const [tipo, setTipo] = useState<MissingType>("all");
  const [search, setSearch] = useState("");
  const [grp, setGrp] = useState("");
  const [updated, setUpdated] = useState(0);

  const groups = useMemo(() => Array.from(new Set(db.map((row) => row.grupoArticulo).filter(Boolean))).sort(), [db]);
  const visible = useMemo(() => filterRows(db, { tipo, search, grp }), [db, tipo, search, grp]);
  const progress = useMemo(() => {
    const done = db.filter((row) => !isEmpty(row.familia || row.familiaAsignada) && !isEmpty(row.categoriaEcom || row.catAsignada)).length;
    return { done, pct: db.length ? Math.round((done / db.length) * 100) : 0 };
  }, [db]);

  async function bulk(field: "familia" | "cat") {
    let count = 0;
    for (const row of visible) {
      const sourceField = field === "familia" ? "familia" : "categoriaEcom";
      if (!isEmpty(row[sourceField]) || !isEmpty(field === "familia" ? row.familiaAsignada : row.catAsignada)) continue;
      const top = getSuggestions(db, row.grupoArticulo, sourceField, selFmts)[0];
      if (!top) continue;
      await setWData(row.sku, field, top.value);
      count += 1;
    }
    setUpdated(count);
  }

  return (
    <div className="content">
      <section className="toolbar twoRows">
        <input placeholder="Buscar SKU/descripción" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select value={tipo} onChange={(event) => setTipo(event.target.value as MissingType)}>
          <option value="all">Sin Familia o Sin Cat.</option>
          <option value="nof">Solo sin Familia</option>
          <option value="noc">Solo sin Cat.</option>
          <option value="both">Sin ambos</option>
        </select>
        <select value={grp} onChange={(event) => setGrp(event.target.value)}>
          <option value="">Todos los grupos</option>
          {groups.map((item) => <option key={item}>{item}</option>)}
        </select>
        <span className="counter">{visible.length.toLocaleString()} productos encontrados</span>
        <FormatFilter />
      </section>

      <section className="progressPanel">
        <div className="progressText"><strong>Progreso</strong><span>{progress.pct}% - {progress.done.toLocaleString()} de {db.length.toLocaleString()} completados</span></div>
        <div className="progressBar"><i style={{ width: `${progress.pct}%` }} /></div>
        <div className="actions">
          <button onClick={() => void bulk("familia")}><Wand2 size={16} /> Asignar Familia top sugerencia</button>
          <button onClick={() => void bulk("cat")}><Wand2 size={16} /> Asignar Cat. top sugerencia</button>
          <button className="ghost" onClick={() => void exportWorked(visible.map((row) => row.sku))}><Download size={16} /> Exportar Trabajados</button>
          <span className="counter">{updated} actualizados</span>
        </div>
      </section>

      <div className="tableWrap workTable">
        <table>
          <thead><tr><th>SKU</th><th>Descripción SAP</th><th>Marca</th><th>Grupo</th><th>Familia / Sugerencias</th><th>Cat. eCommerce / Sugerencias</th></tr></thead>
          <tbody>{visible.slice(0, 100).map((row) => <WorkRow key={row.sku} row={row} />)}</tbody>
        </table>
      </div>
    </div>
  );
}

function WorkRow({ row }: { row: Product }) {
  const { db, selFmts, setWData } = useStore();
  return (
    <tr>
      <td>{row.sku}</td>
      <td>{row.descripcionSap}</td>
      <td>{row.marca}</td>
      <td>{row.grupoArticulo}</td>
      <td><EditableCell row={row} field="familia" suggestions={getSuggestions(db, row.grupoArticulo, "familia", selFmts)} onSave={(value) => void setWData(row.sku, "familia", value)} /></td>
      <td><EditableCell row={row} field="categoriaEcom" suggestions={getSuggestions(db, row.grupoArticulo, "categoriaEcom", selFmts)} onSave={(value) => void setWData(row.sku, "cat", value)} /></td>
    </tr>
  );
}

function EditableCell({ row, field, suggestions, onSave }: { row: Product; field: "familia" | "categoriaEcom"; suggestions: Array<{ value: string; pct: number }>; onSave: (value: string) => void }) {
  const assigned = field === "familia" ? row.familiaAsignada : row.catAsignada;
  const value = row[field] || assigned;
  const [draft, setDraft] = useState(assigned);

  if (!isEmpty(row[field])) return <span className="badge ok" title={row[field]}>{truncate(row[field], 28)}</span>;

  return (
    <div className="editCell">
      <input value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={() => onSave(draft)} placeholder="Asignar..." />
      {value ? <span className="badge ok">{truncate(value, 28)}</span> : null}
      <div className="suggestions">
        {suggestions.map((item) => (
          <button key={item.value} className="suggestion" onClick={() => { setDraft(item.value); onSave(item.value); }} title={item.value}>
            {truncate(item.value, 18)} <strong>{item.pct}%</strong>
          </button>
        ))}
      </div>
    </div>
  );
}

function filterRows(rows: Product[], filters: { tipo: MissingType; search: string; grp: string }): Product[] {
  const search = filters.search.trim().toLowerCase();
  return rows.filter((row) => {
    const noFamilia = isEmpty(row.familia) && isEmpty(row.familiaAsignada);
    const noCategoria = isEmpty(row.categoriaEcom) && isEmpty(row.catAsignada);
    if (filters.tipo === "nof" && !noFamilia) return false;
    if (filters.tipo === "noc" && !noCategoria) return false;
    if (filters.tipo === "both" && (!noFamilia || !noCategoria)) return false;
    if (filters.tipo === "all" && !(noFamilia || noCategoria)) return false;
    if (filters.grp && row.grupoArticulo !== filters.grp) return false;
    if (search && !`${row.sku} ${row.descripcionSap} ${row.nombre}`.toLowerCase().includes(search)) return false;
    return true;
  });
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}
