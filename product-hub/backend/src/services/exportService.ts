import ExcelJS from "exceljs";
import type { Product } from "../types.js";

export async function buildWorkedExport(products: Product[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Trabajados");

  sheet.columns = [
    { header: "SKU", key: "sku", width: 18 },
    { header: "Descripcion SAP", key: "descripcionSap", width: 38 },
    { header: "Marca", key: "marca", width: 22 },
    { header: "Grupo de Articulo", key: "grupoArticulo", width: 28 },
    { header: "Familia original", key: "familia", width: 30 },
    { header: "Familia nueva", key: "familiaAsignada", width: 30 },
    { header: "Categoria eCommerce original", key: "categoriaEcom", width: 34 },
    { header: "Categoria eCommerce nueva", key: "catAsignada", width: 34 }
  ];

  for (const row of products) {
    sheet.addRow(row);
  }

  sheet.getRow(1).font = { bold: true };
  const data = await workbook.xlsx.writeBuffer();
  return Buffer.from(data);
}
