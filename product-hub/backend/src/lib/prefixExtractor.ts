import type { Product } from "../types.js";

export function extractFormatPrefixes(db: Product[]): string[] {
  const prefixSet = new Set<string>();
  for (const row of db) {
    for (const field of ["familia", "categoriaEcom"] as const) {
      const v = String(row[field] ?? "").trim();
      const m = v.match(/^([A-Za-z]{2,6})[\d_]/);
      if (m) prefixSet.add(m[1].toUpperCase());
    }
  }
  return Array.from(prefixSet).sort();
}
