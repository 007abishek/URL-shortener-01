import { createRxDatabase } from 'rxdb';
import { getRxStorageMemory } from 'rxdb/plugins/storage-memory';
import { urlSchema } from '../db/url.schema.js';
import { randomUUID } from "node:crypto";

export const initDB = async () => {
  const db = await createRxDatabase({
    name: `urlshortener-${randomUUID()}`,
    storage: getRxStorageMemory()
  });

  await db.addCollections({
    urls: {
      schema: urlSchema
    }
  });

  return db;
};
