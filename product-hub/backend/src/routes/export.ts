import { Router } from "express";
import { getProducts } from "../services/memoryStore.js";
import { buildWorkedExport } from "../services/exportService.js";

export const exportRouter = Router();

exportRouter.post("/", async (req, res, next) => {
  try {
    const skus = Array.isArray(req.body.skus) ? new Set<string>(req.body.skus) : null;
    const rows = skus ? getProducts().filter((row) => skus.has(row.sku)) : getProducts();
    const buffer = await buildWorkedExport(rows);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=product-hub-trabajados.xlsx");
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});
