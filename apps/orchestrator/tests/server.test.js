
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

import { createOrchestratorServer } from "../src/server.js";

describe("Orchestrator HTTP Server", () => {
  async function withServer(callback, options = {}) {
    const server = createOrchestratorServer(options);

    server.listen(0, "127.0.0.1");
    await once(server, "listening");

    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    try {
      await callback(baseUrl);
    } finally {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }
  }

  it("should return HTTP 200 for GET /health", async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/health`);
      const body = await response.json();

      assert.equal(response.status, 200);
      assert.equal(body.status, "healthy");
      assert.equal(body.service, "weighsoft-agentic-orchestrator");
      assert.equal(body.environment, "development");
    });
  });

  it("should report agent execution as disabled by default", async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/health`);
      const body = await response.json();

      assert.equal(body.agentExecutionEnabled, false);
    });
  });

  it("should return HTTP 404 for unknown routes", async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/unknown`);
      const body = await response.json();

      assert.equal(response.status, 404);
      assert.equal(body.error, "Not Found");
    });
  });

  it("should return HTTP 404 for unsupported methods", async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/health`, {
        method: "POST",
      });

      assert.equal(response.status, 404);
    });
  });

  it("should return JSON and disable caching", async () => {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/health`);

      assert.match(
        response.headers.get("content-type"),
        /application\/json/
      );

      assert.equal(
        response.headers.get("cache-control"),
        "no-store"
      );
    });
  });
});
