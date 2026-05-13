export interface Product {
  id: number;
  sku: string;
  descripcionSap: string;
  nombre: string;
  marca: string;
  grupoArticulo: string;
  familia: string;
  categoriaEcom: string;
  formato: string;
  website: string;
  estadoSL: string;
  precio: number | null;
  precioMerca: number | null;
  foto: string;
  descripDetallada: string;
  familiaAsignada: string;
  catAsignada: string;
}

export interface Suggestion {
  value: string;
  count: number;
  pct: number;
}

export type MissingType = "all" | "nof" | "noc" | "both";
export type PageName = "dashboard" | "kpi" | "validator" | "work";
