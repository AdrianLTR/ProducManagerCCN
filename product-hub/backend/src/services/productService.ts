import { isEmpty } from "../lib/empty.js";
import type { MissingType, Product } from "../types.js";

export interface ProductFilters {
  page?: number;
  limit?: number;
  tipo?: MissingType;
  grp?: string;
  search?: string;
  marca?: string;
  formato?: string;
  website?: string;
}

export function applyProductFilters(products: Product[], filters: ProductFilters): Product[] {
  const tipo = filters.tipo ?? "all";
  const search = (filters.search ?? "").trim().toLowerCase();
  const grp = (filters.grp ?? "").trim();
  const marca = (filters.marca ?? "").trim();
  const formato = (filters.formato ?? "").trim().toLowerCase();
  const website = (filters.website ?? "").trim().toLowerCase();

  return products.filter((row) => {
    const noFamilia = isEmpty(row.familia) && isEmpty(row.familiaAsignada);
    const noCategoria = isEmpty(row.categoriaEcom) && isEmpty(row.catAsignada);

    if (tipo === "nof" && !noFamilia) return false;
    if (tipo === "noc" && !noCategoria) return false;
    if (tipo === "both" && (!noFamilia || !noCategoria)) return false;
    if (tipo === "all" && !(noFamilia || noCategoria)) return false;
    if (grp && row.grupoArticulo !== grp) return false;
    if (marca && row.marca !== marca) return false;
    if (formato && !row.formato.toLowerCase().includes(formato)) return false;
    if (website && !row.website.toLowerCase().includes(website)) return false;
    if (search) {
      const haystack = `${row.sku} ${row.descripcionSap} ${row.nombre}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    return true;
  });
}

export function paginate<T>(rows: T[], page = 1, limit = 50): { rows: T[]; total: number; page: number; limit: number } {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(500, Math.max(1, limit));
  const start = (safePage - 1) * safeLimit;
  return {
    rows: rows.slice(start, start + safeLimit),
    total: rows.length,
    page: safePage,
    limit: safeLimit
  };
}
