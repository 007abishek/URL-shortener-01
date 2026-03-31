import express from "express";
import { initDB } from "./db/rxdb.js";
import { createRoutes } from "./routes/url.routes.js";

const app = express();
app.use(express.json());

export const startApp = async () => {
  const db = await initDB();

  if (process.env.NODE_ENV !== "test") {
    db.urls.find().$.subscribe((docs) => {
      console.log("Live data:", docs.map((d) => d.toJSON()));
    });
  }

  app.use("/", createRoutes(db));

  return app;
};
