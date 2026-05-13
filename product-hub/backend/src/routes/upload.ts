import { Router } from "express";
import multer from "multer";
import { extractFormatPrefixes } from "../lib/prefixExtractor.js";
import { parseProductsFromExcel } from "../services/excelParser.js";
import { replaceProducts } from "../services/memoryStore.js";

const upload = multer({ storage: multer.memoryStorage() });
export const uploadRouter = Router();

uploadRouter.post("/", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "Falta el archivo Excel." });
      return;
    }

    const rows = await parseProductsFromExcel(req.file.buffer);
    replaceProducts(rows, req.file.originalname);
    res.json({
      count: rows.length,
      fileName: req.file.originalname,
      formatPrefixes: extractFormatPrefixes(rows)
    });
  } catch (error) {
    next(error);
  }
});
