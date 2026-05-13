import { useEffect, useState } from "react";
import { fetchFacets, fetchFilteredProducts } from "../lib/api";
import { isEmpty } from "../lib/empty";
import type { MissingType, Product } from "../types";

export function KpiDetail() {
  const [tipo, setTipo] = useState<MissingType>("all");
  const [marca, setMarca] = useState("");
  const [search, setSearch] = useState("");
  const [marcas, setMarcas] = useState<string[]>([]);
  const [rows, setRows] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    void fetchFacets().then((data) => setMarcas(data.marcas));
  }, []);

  useEffect(() => {
    void fetchFilteredProducts({ tipo, marca, search, limit: 100 }).then((data) => {
      setRows(data.rows);
      setTotal(data.total);
    });
  }, [tipo, marca, search]);

  return (
    <div className="content">
      <section className="toolbar">
        <select value={tipo} onChange={(event) => setTipo(event.target.value as MissingType)}>
          <option value="all">Sin Familia o Sin Cat.</option>
          <option value="nof">Solo sin Familia</option>
          <option value="noc">Solo sin Cat.</option>
          <option value="both">Sin ambos</option>
        </select>
        <select value={marca} onChange={(event) => setMarca(event.target.value)}>
          <option value="">Todas las marcas</option>
          {marcas.map((item) => <option key={item}>{item}</option>)}
        </select>
        <input placeholder="Buscar SKU/descripción" value={search} onChange={(event) => setSearch(event.target.value)} />
        <button className="ghost" onClick={() => { setTipo("all"); setMarca(""); setSearch(""); }}>Resetear</button>
        <span className="counter">{total.toLocaleString()} productos</span>
      </section>
      <ProductGrid rows={rows} />
    </div>
  );
}

function ProductGrid({ rows }: { rows: Product[] }) {
  return (
    <div className="tableWrap">
      <table>
        <thead><tr><th>SKU</th><th>Descripción SAP</th><th>Marca</th><th>Grupo</th><th>Familia</th><th>Cat. eCommerce</th><th>Estado SL</th><th>Website</th><th>Precio</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.sku}>
              <td>{row.sku}</td>
              <td>{row.descripcionSap}</td>
              <td>{row.marca}</td>
              <td>{row.grupoArticulo}</td>
              <td className={isEmpty(row.familia) ? "missing" : ""}>{row.familia || row.familiaAsignada || "Vacio"}</td>
              <td className={isEmpty(row.categoriaEcom) ? "missing" : ""}>{row.categoriaEcom || row.catAsignada || "Vacio"}</td>
              <td>{row.estadoSL}</td>
              <td>{row.website}</td>
              <td>{row.precio ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
