import cors from "cors";
import express from "express";
import { exportRouter } from "./routes/export.js";
import { productsRouter } from "./routes/products.js";
import { statsRouter } from "./routes/stats.js";
import { uploadRouter } from "./routes/upload.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/upload", uploadRouter);
app.use("/api/products", productsRouter);
app.use("/api/stats", statsRouter);
app.use("/api/export", exportRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(port, () => {
  console.log(`Product Hub API running on http://localhost:${port}`);
});
