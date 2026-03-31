import { describe, expect, test } from "@jest/globals";

const startTestServer = async () => {
  process.env.NODE_ENV = "test";
  const { startApp } = await import("../dist/app.js");

  const app = await startApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  const address = server.address();
  const port = address && typeof address === "object" ? address.port : null;
  if (!port) throw new Error("Failed to bind ephemeral port");

  const baseUrl = `http://127.0.0.1:${port}`;

  return { server, baseUrl };
};

const stopServer = async (server) =>
  new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });

describe("URL Shortener API", () => {
  test("POST /shorten returns a shortUrl", async () => {
    const { server, baseUrl } = await startTestServer();
    try {
      const response = await fetch(`${baseUrl}/shorten`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ longUrl: "https://example.com/path" }),
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(typeof body.shortUrl).toBe("string");

      const short = new URL(body.shortUrl);
      expect(short.pathname.length).toBe(1 + 6);
    } finally {
      await stopServer(server);
    }
  });

  test("POST /shorten validates request body", async () => {
    const { server, baseUrl } = await startTestServer();
    try {
      const response = await fetch(`${baseUrl}/shorten`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
      const body = await response.json();
      expect(body).toEqual({ message: "URL required" });
    } finally {
      await stopServer(server);
    }
  });

  test("GET /:shortId redirects to the long URL", async () => {
    const { server, baseUrl } = await startTestServer();
    try {
      const createResponse = await fetch(`${baseUrl}/shorten`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ longUrl: "https://example.com/redirect-me" }),
      });

      expect(createResponse.status).toBe(200);
      const { shortUrl } = await createResponse.json();
      const shortId = new URL(shortUrl).pathname.slice(1);

      const redirectResponse = await fetch(`${baseUrl}/${shortId}`, {
        redirect: "manual",
      });

      expect(redirectResponse.status).toBe(302);
      expect(redirectResponse.headers.get("location")).toBe(
        "https://example.com/redirect-me",
      );
    } finally {
      await stopServer(server);
    }
  });

  test("GET /:shortId returns 404 for unknown ids", async () => {
    const { server, baseUrl } = await startTestServer();
    try {
      const response = await fetch(`${baseUrl}/doesnotexist`, {
        redirect: "manual",
      });

      expect(response.status).toBe(404);
      const body = await response.json();
      expect(body).toEqual({ message: "Not found" });
    } finally {
      await stopServer(server);
    }
  });
});

