import { isEmpty } from "./empty";
import { catMatchesFmt } from "./formatMatcher";
import type { Product, Suggestion } from "../types";

export function getSuggestions(
  db: Product[],
  grupoArticulo: string,
  field: "familia" | "categoriaEcom",
  selFmts: string[],
  limit = 4
): Suggestion[] {
  const group = db.filter((row) => row.grupoArticulo === grupoArticulo && !isEmpty(row[field]));
  const total = group.length;
  const counts: Record<string, number> = {};

  for (const row of group) {
    const v = String(row[field] ?? "").trim();
    if (!catMatchesFmt(v, selFmts)) continue;
    counts[v] = (counts[v] ?? 0) + 1;
  }

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([value, count]) => ({
      value,
      count,
      pct: total ? Math.round((count / total) * 100) : 0
    }));
}
