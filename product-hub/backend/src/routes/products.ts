import { Router } from "express";
import { extractFormatPrefixes } from "../lib/prefixExtractor.js";
import { getLoadedFileName, getProducts, updateProductAssignment } from "../services/memoryStore.js";
import { applyProductFilters, paginate } from "../services/productService.js";
import { getSuggestions } from "../services/suggestionService.js";
import type { MissingType, WorkField } from "../types.js";

export const productsRouter = Router();

function numberParam(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

productsRouter.get("/", (req, res) => {
  const products = getProducts();
  const page = numberParam(req.query.page, 1);
  const limit = numberParam(req.query.limit, 50);
  res.json({
    ...paginate(products, page, limit),
    fileName: getLoadedFileName(),
    formatPrefixes: extractFormatPrefixes(products)
  });
});

productsRouter.get("/filter", (req, res) => {
  const filtered = applyProductFilters(getProducts(), {
    page: numberParam(req.query.page, 1),
    limit: numberParam(req.query.limit, 50),
    tipo: (req.query.tipo as MissingType | undefined) ?? "all",
    grp: String(req.query.grp ?? ""),
    search: String(req.query.search ?? ""),
    marca: String(req.query.marca ?? ""),
    formato: String(req.query.formato ?? ""),
    website: String(req.query.website ?? "")
  });
  res.json(paginate(filtered, numberParam(req.query.page, 1), numberParam(req.query.limit, 50)));
});

productsRouter.get("/facets", (_req, res) => {
  const rows = getProducts();
  const groups = Array.from(new Set(rows.map((row) => row.grupoArticulo).filter(Boolean))).sort();
  const marcas = Array.from(new Set(rows.map((row) => row.marca).filter(Boolean))).sort();
  res.json({ groups, marcas, formatPrefixes: extractFormatPrefixes(rows) });
});

productsRouter.get("/suggestions", (req, res) => {
  const grupo = String(req.query.grupo ?? "");
  const field = String(req.query.field ?? "familia") as WorkField;
  const fmts = String(req.query.fmts ?? "")
    .split(",")
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean);

  if (field !== "familia" && field !== "categoriaEcom") {
    res.status(400).json({ error: "field debe ser familia o categoriaEcom." });
    return;
  }

  res.json(getSuggestions(getProducts(), grupo, field, fmts));
});

productsRouter.put("/:sku", (req, res) => {
  const updated = updateProductAssignment(req.params.sku, {
    familiaAsignada: typeof req.body.familiaAsignada === "string" ? req.body.familiaAsignada : undefined,
    catAsignada: typeof req.body.catAsignada === "string" ? req.body.catAsignada : undefined
  });

  if (!updated) {
    res.status(404).json({ error: "Producto no encontrado." });
    return;
  }

  res.json(updated);
});
