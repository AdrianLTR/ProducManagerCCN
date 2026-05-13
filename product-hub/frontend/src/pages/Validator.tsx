import { useMemo } from "react";
import { isEmpty } from "../lib/empty";
import { useStore } from "../store/useStore";

export function Validator() {
  const rows = useStore((state) => state.db);
  const invalid = useMemo(
    () =>
      rows
        .map((row) => ({
          row,
          issues: [
            isEmpty(row.nombre) ? "Sin Nombre" : "",
            isEmpty(row.foto) ? "Sin Foto" : "",
            isEmpty(row.descripDetallada) ? "Sin Descripción" : "",
            isEmpty(row.website) ? "Sin Website" : "",
            row.precio === null || row.precio <= 0 ? "Precio inválido" : ""
          ].filter(Boolean)
        }))
        .filter((item) => item.issues.length),
    [rows]
  );

  return (
    <div className="content">
      <section className="toolbar"><span className="counter">{invalid.length.toLocaleString()} productos con problemas</span></section>
      <div className="tableWrap">
        <table>
          <thead><tr><th>SKU</th><th>Descripción SAP</th><th>Marca</th><th>Problemas detectados</th></tr></thead>
          <tbody>
            {invalid.map(({ row, issues }) => (
              <tr key={row.sku}>
                <td>{row.sku}</td>
                <td>{row.descripcionSap}</td>
                <td>{row.marca}</td>
                <td><div className="badges">{issues.map((issue) => <span className="badge warn" key={issue}>{issue}</span>)}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
