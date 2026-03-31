import { Router } from "express";
import { shortenUrl, redirectUrl } from "../controllers/url.controller.js";

export const createRoutes = (db: any) => {
  const router = Router();

  router.post("/shorten", shortenUrl(db));
  router.get("/:shortId", redirectUrl(db));

  return router;
};