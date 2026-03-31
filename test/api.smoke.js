import assert from "node:assert/strict";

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

const tests = [
  {
    name: "POST /shorten returns a shortUrl",
    run: async () => {
      const { server, baseUrl } = await startTestServer();
      try {
        const response = await fetch(`${baseUrl}/shorten`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ longUrl: "https://example.com/path" }),
        });

        assert.equal(response.status, 200);
        const body = await response.json();
        assert.equal(typeof body.shortUrl, "string");

        const short = new URL(body.shortUrl);
        assert.equal(short.pathname.length, 1 + 6);
      } finally {
        server.close();
      }
    },
  },
  {
    name: "POST /shorten validates request body",
    run: async () => {
      const { server, baseUrl } = await startTestServer();
      try {
        const response = await fetch(`${baseUrl}/shorten`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({}),
        });

        assert.equal(response.status, 400);
        const body = await response.json();
        assert.equal(body.message, "URL required");
      } finally {
        server.close();
      }
    },
  },
  {
    name: "GET /:shortId redirects to the long URL",
    run: async () => {
      const { server, baseUrl } = await startTestServer();
      try {
        const createResponse = await fetch(`${baseUrl}/shorten`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ longUrl: "https://example.com/redirect-me" }),
        });

        assert.equal(createResponse.status, 200);
        const createBody = await createResponse.json();
        const shortId = new URL(createBody.shortUrl).pathname.slice(1);

        const redirectResponse = await fetch(`${baseUrl}/${shortId}`, {
          redirect: "manual",
        });

        assert.equal(redirectResponse.status, 302);
        assert.equal(
          redirectResponse.headers.get("location"),
          "https://example.com/redirect-me",
        );
      } finally {
        server.close();
      }
    },
  },
  {
    name: "GET /:shortId returns 404 for unknown ids",
    run: async () => {
      const { server, baseUrl } = await startTestServer();
      try {
        const response = await fetch(`${baseUrl}/doesnotexist`, {
          redirect: "manual",
        });

        assert.equal(response.status, 404);
        const body = await response.json();
        assert.equal(body.message, "Not found");
      } finally {
        server.close();
      }
    },
  },
];

let failures = 0;
for (const t of tests) {
  try {
    await t.run();
    console.log(`ok - ${t.name}`);
  } catch (err) {
    failures += 1;
    console.error(`not ok - ${t.name}`);
    console.error(err);
  }
}

if (failures > 0) process.exitCode = 1;
