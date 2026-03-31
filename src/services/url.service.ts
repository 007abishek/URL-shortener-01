import type { UrlDatabase } from "../db/rxdb.js";

export const createShortUrl = async (
  db: UrlDatabase,
  longUrl: string,
): Promise<string> => {
  const { nanoid } = await import("nanoid");

  const shortId = nanoid(6);

  await db.urls.insert({
    shortId,
    longUrl,
    clicks: 0,
    createdAt: new Date().toISOString(),
  });

  return shortId;
};

export const getLongUrl = async (
  db: UrlDatabase,
  shortId: string,
): Promise<string | null> => {
  const doc = await db.urls.findOne(shortId).exec();

  if (!doc) return null;

  await doc.incrementalPatch({
    clicks: doc.clicks + 1,
  });

  return doc.longUrl;
};
