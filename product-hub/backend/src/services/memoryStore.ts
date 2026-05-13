import type { Product } from "../types.js";

let products: Product[] = [];
let loadedFileName = "";

export function replaceProducts(rows: Product[], fileName: string): void {
  products = rows;
  loadedFileName = fileName;
}

export function getProducts(): Product[] {
  return products;
}

export function getLoadedFileName(): string {
  return loadedFileName;
}

export function updateProductAssignment(
  sku: string,
  data: Partial<Pick<Product, "familiaAsignada" | "catAsignada">>
): Product | null {
  const item = products.find((row) => row.sku === sku);
  if (!item) return null;
  if (data.familiaAsignada !== undefined) item.familiaAsignada = data.familiaAsignada.trim();
  if (data.catAsignada !== undefined) item.catAsignada = data.catAsignada.trim();
  return item;
}
