import { createServer } from "node:http";

export function createOrchestratorServer({
  nodeEnv = "development",
  agentExecutionEnabled = false,
} = {}) {
  return createServer((request, response) => {
    response.setHeader("Content-Type", "application/json");
    response.setHeader("Cache-Control", "no-store");

    if (
      request.method === "GET" &&
      new URL(request.url, "http://localhost").pathname === "/health"
    ) {
      response.writeHead(200);

      response.end(
        JSON.stringify({
          status: "healthy",
          service: "weighsoft-agentic-orchestrator",
          environment: nodeEnv,
          agentExecutionEnabled,
        }),
      );

      return;
    }

    response.writeHead(404);
    response.end(JSON.stringify({ error: "Not Found" }));
  });
}
