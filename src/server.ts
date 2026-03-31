import { startApp } from "./app.js";

const PORT = 5000;

startApp().then((app) => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error("❌ Failed to start server:", err);
});