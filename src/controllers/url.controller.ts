import type { Request, Response } from "express";
import { createShortUrl, getLongUrl } from "../services/url.service.js";
import type { UrlDatabase } from "../db/rxdb.js";

export const shortenUrl =
  (db: UrlDatabase) =>
  async (req: Request<{}, unknown, { longUrl?: unknown }>, res: Response) => {
  const { longUrl } = req.body;

  if (!longUrl || typeof longUrl !== "string") {
    return res.status(400).json({ message: "URL required" });
  }

  const shortId = await createShortUrl(db, longUrl);

  res.json({
    shortUrl: `http://localhost:5000/${shortId}`,
  });
};

export const redirectUrl =
  (db: UrlDatabase) =>
  async (req: Request<{ shortId?: string }>, res: Response) => {
    const { shortId } = req.params;

    if (!shortId || typeof shortId !== "string") {
      return res.status(400).json({ message: "Url required" });
    }

    const longUrl = await getLongUrl(db, shortId);

    if (!longUrl) {
      return res.status(404).json({ message: "Not found" });
    }

    res.redirect(longUrl);
  };
