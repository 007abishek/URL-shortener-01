import type { RxCollection, RxDatabase } from "rxdb";
import { createRxDatabase } from "rxdb";
import { getRxStorageMemory } from "rxdb/plugins/storage-memory";
import { randomUUID } from "node:crypto";
import { urlSchema } from "./url.schema.js";
import type { UrlDocType } from "./url.schema.js";

export type UrlCollections = {
  urls: RxCollection<UrlDocType>;
};

export type UrlDatabase = RxDatabase<UrlCollections>;

export const initDB = async (): Promise<UrlDatabase> => {
  const db = await createRxDatabase<UrlCollections>({
    name: `urlshortener-${randomUUID()}`,
    storage: getRxStorageMemory(),
  });

  await db.addCollections({
    urls: {
      schema: urlSchema,
    },
  });

  return db;
};
