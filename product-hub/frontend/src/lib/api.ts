import type { MissingType, Product, Suggestion } from "../types";

const jsonHeaders = { "Content-Type": "application/json" };

async function asJson<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<T>;
}

export async function uploadExcel(file: File): Promise<{ count: number; fileName: string; formatPrefixes: string[] }> {
  const body = new FormData();
  body.append("file", file);
  return asJson(fetch("/api/upload", { method: "POST", body }));
}

export async function fetchProducts(page = 1, limit = 500): Promise<{ rows: Product[]; total: number; fileName: string; formatPrefixes: string[] }> {
  return asJson(fetch(`/api/products?page=${page}&limit=${limit}`));
}

export async function fetchFilteredProducts(params: {
  tipo?: MissingType;
  grp?: string;
  search?: string;
  marca?: string;
  formato?: string;
  website?: string;
  page?: number;
  limit?: number;
}): Promise<{ rows: Product[]; total: number; page: number; limit: number }> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return asJson(fetch(`/api/products/filter?${query.toString()}`));
}

export async function fetchFacets(): Promise<{ groups: string[]; marcas: string[]; formatPrefixes: string[] }> {
  return asJson(fetch("/api/products/facets"));
}

export async function fetchSuggestions(grupo: string, field: "familia" | "categoriaEcom", fmts: string[]): Promise<Suggestion[]> {
  const query = new URLSearchParams({ grupo, field, fmts: fmts.join(",") });
  return asJson(fetch(`/api/products/suggestions?${query.toString()}`));
}

export async function updateAssignment(sku: string, body: { familiaAsignada?: string; catAsignada?: string }): Promise<Product> {
  return asJson(fetch(`/api/products/${encodeURIComponent(sku)}`, { method: "PUT", headers: jsonHeaders, body: JSON.stringify(body) }));
}

export async function fetchStats<T>(): Promise<T> {
  return asJson(fetch("/api/stats"));
}

export async function exportWorked(skus?: string[]): Promise<void> {
  const response = await fetch("/api/export", {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ skus })
  });
  if (!response.ok) throw new Error(await response.text());
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "product-hub-trabajados.xlsx";
  a.click();
  URL.revokeObjectURL(url);
}
