import { Router } from "express";
import { shortenUrl, redirectUrl } from "../controllers/url.controller.js";
import type { UrlDatabase } from "../db/rxdb.js";

export const createRoutes = (db: UrlDatabase) => {
  const router = Router();

  router.post("/shorten", shortenUrl(db));
  router.get("/:shortId", redirectUrl(db));

  return router;
};
