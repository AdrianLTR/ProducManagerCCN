import { isEmpty } from "../lib/empty.js";
import type { Product } from "../types.js";

function pct(count: number, total: number): number {
  return total ? Math.round((count / total) * 100) : 0;
}

function topCounts(rows: Product[], getValue: (row: Product) => string, limit: number) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = getValue(row).trim() || "Vacio";
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

export function buildStats(products: Product[]) {
  const total = products.length;
  const sinFamilia = products.filter((row) => isEmpty(row.familia) && isEmpty(row.familiaAsignada)).length;
  const sinCategoria = products.filter((row) => isEmpty(row.categoriaEcom) && isEmpty(row.catAsignada)).length;
  const conPrecio = products.filter((row) => row.precio !== null && row.precio > 0).length;
  const completos = products.filter((row) =>
    [row.nombre, row.familia || row.familiaAsignada, row.categoriaEcom || row.catAsignada, row.descripDetallada, row.foto, row.website, row.estadoSL].every((value) => !isEmpty(value))
  ).length;
  const marcas = new Set(products.map((row) => row.marca).filter((value) => !isEmpty(value)));

  const fields = [
    ["Nombre", "nombre"],
    ["Familia", "familia"],
    ["Categoria eCommerce", "categoriaEcom"],
    ["Descripción detallada", "descripDetallada"],
    ["Foto descriptiva SL", "foto"],
    ["Website", "website"],
    ["Estado SL", "estadoSL"]
  ] as const;

  const completitud = fields
    .map(([name, key]) => ({
      name,
      pct: pct(products.filter((row) => !isEmpty(row[key])).length, total)
    }))
    .sort((a, b) => a.pct - b.pct);

  const missingByGroup = (field: "familia" | "categoriaEcom") =>
    topCounts(products.filter((row) => isEmpty(row[field])), (row) => row.grupoArticulo, 7).map((item) => ({
      ...item,
      pct: pct(item.count, total)
    }));

  const priceCoverage = topCounts(products, (row) => row.grupoArticulo, 100)
    .map((item) => {
      const groupRows = products.filter((row) => (row.grupoArticulo.trim() || "Vacio") === item.name);
      const priced = groupRows.filter((row) => row.precio !== null && row.precio > 0).length;
      return { name: item.name, count: groupRows.length, pct: pct(priced, groupRows.length) };
    })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 8);

  return {
    kpis: {
      total,
      sinFamilia,
      sinFamiliaPct: pct(sinFamilia, total),
      sinCategoria,
      sinCategoriaPct: pct(sinCategoria, total),
      completos,
      completosPct: pct(completos, total),
      marcasUnicas: marcas.size,
      conPrecio,
      conPrecioPct: pct(conPrecio, total)
    },
    estadoSL: topCounts(products, (row) => row.estadoSL, 8),
    completitud,
    topGruposSinFamilia: missingByGroup("familia"),
    topGruposSinCategoria: missingByGroup("categoriaEcom"),
    topMarcas: topCounts(products, (row) => row.marca, 8),
    coberturaPrecio: priceCoverage
  };
}
