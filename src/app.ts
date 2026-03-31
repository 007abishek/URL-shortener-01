import express from "express";
import { initDB } from "./db/rxdb.js";
import { createRoutes } from "./routes/url.routes.js";

const app = express();
app.use(express.json());

export const startApp = async () => {
  const db = await initDB();

  if (process.env.NODE_ENV !== "test") {
    db.urls?.find().$.subscribe((docs: any) => {
      console.log("Live data:", docs.map((d: any) => d.toJSON()));
    });
  }

  app.use("/", createRoutes(db));

  return app;
};
