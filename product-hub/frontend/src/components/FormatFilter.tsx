import { X } from "lucide-react";
import { useStore } from "../store/useStore";

export function FormatFilter() {
  const { formatPrefixes, selFmts, setSelFmts, clearSelFmts } = useStore();

  function toggle(fmt: string) {
    setSelFmts(selFmts.includes(fmt) ? selFmts.filter((item) => item !== fmt) : [...selFmts, fmt]);
  }

  if (!formatPrefixes.length) return <p className="muted">Carga un Excel para detectar formatos.</p>;

  return (
    <div className="formatBar">
      {formatPrefixes.map((fmt) => (
        <label key={fmt} className={selFmts.includes(fmt) ? "chip selected" : "chip"}>
          <input type="checkbox" checked={selFmts.includes(fmt)} onChange={() => toggle(fmt)} />
          {fmt}
        </label>
      ))}
      {selFmts.length ? (
        <button className="ghost small" onClick={clearSelFmts}>
          <X size={14} />
          Limpiar
        </button>
      ) : null}
    </div>
  );
}
