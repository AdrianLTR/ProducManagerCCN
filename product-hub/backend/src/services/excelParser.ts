import ExcelJS from "exceljs";
import { cleanNumber, cleanText, isEmpty } from "../lib/empty.js";
import type { Product } from "../types.js";

const columnMap = {
  Sku: "sku",
  "Descripcion SAP": "descripcionSap",
  Nombre: "nombre",
  Marca: "marca",
  "Grupo de Articulo": "grupoArticulo",
  Familia: "familia",
  "Categoria eCommerce": "categoriaEcom",
  Formato: "formato",
  Website: "website",
  "Estado SL": "estadoSL",
  "Precio Regular": "precio",
  "Precio Merca": "precioMerca",
  "Foto descriptiva SL": "foto",
  "Descripción detallada": "descripDetallada"
} as const;

type ExcelColumn = keyof typeof columnMap;
type ProductColumn = (typeof columnMap)[ExcelColumn];

export async function parseProductsFromExcel(buffer: Buffer): Promise<Product[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const worksheet = workbook.worksheets[0];
  if (!worksheet) return [];

  const headerRow = worksheet.getRow(1);
  const headers = new Map<number, ProductColumn>();

  headerRow.eachCell((cell, colNumber) => {
    const header = cleanText(cell.value);
    if (header in columnMap) {
      headers.set(colNumber, columnMap[header as ExcelColumn]);
    }
  });

  const rows: Product[] = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;

    const draft: Record<ProductColumn, unknown> = {
      sku: "",
      descripcionSap: "",
      nombre: "",
      marca: "",
      grupoArticulo: "",
      familia: "",
      categoriaEcom: "",
      formato: "",
      website: "",
      estadoSL: "",
      precio: null,
      precioMerca: null,
      foto: "",
      descripDetallada: ""
    };

    for (const [colNumber, key] of headers) {
      draft[key] = row.getCell(colNumber).value;
    }

    const values = Object.values(draft);
    if (values.every(isEmpty)) return;

    rows.push({
      id: rows.length + 1,
      sku: cleanText(draft.sku),
      descripcionSap: cleanText(draft.descripcionSap),
      nombre: cleanText(draft.nombre),
      marca: cleanText(draft.marca),
      grupoArticulo: cleanText(draft.grupoArticulo),
      familia: cleanText(draft.familia),
      categoriaEcom: cleanText(draft.categoriaEcom),
      formato: cleanText(draft.formato),
      website: cleanText(draft.website),
      estadoSL: cleanText(draft.estadoSL),
      precio: cleanNumber(draft.precio),
      precioMerca: cleanNumber(draft.precioMerca),
      foto: cleanText(draft.foto),
      descripDetallada: cleanText(draft.descripDetallada),
      familiaAsignada: "",
      catAsignada: ""
    });
  });

  return rows;
}
