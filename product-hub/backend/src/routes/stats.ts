import { Router } from "express";
import { getProducts } from "../services/memoryStore.js";
import { buildStats } from "../services/statsService.js";

export const statsRouter = Router();

statsRouter.get("/", (_req, res) => {
  res.json(buildStats(getProducts()));
});
