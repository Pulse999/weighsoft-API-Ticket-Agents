
import { config } from "./config/env.js";
import { bootstrap } from "./bootstrap.js";

console.log("\n======================================");
console.log(" Weighsoft Agentic SDLC Orchestrator");
console.log("======================================");

console.log(`Environment: ${config.nodeEnv}`);
console.log(`Port: ${config.port}`);

// Initialize application services.
const services = bootstrap();

console.log("\nAI Provider Configuration:");

console.log(
  `OpenAI: ${
    services.status.openaiConfigured
      ? "Configured"
      : "Not configured"
  }`
);

console.log(
  `Anthropic: ${
    services.status.anthropicConfigured
      ? "Configured"
      : "Not configured"
  }`
);

console.log("\nGitHub Integration:");

console.log(
  `Repository: ${
    services.status.githubConfigured
      ? `${config.github.owner}/${config.github.repo}`
      : "Not configured"
  }`
);

console.log(
  `GitHub authentication: ${
    services.status.githubConfigured
      ? "Configured"
      : "Not configured"
  }`
);

console.log("\nInitialized Services:");

console.log(
  `Provider manager: ${services.providerManager ? "Ready" : "Unavailable"}`
);

console.log(
  `Agent executor: ${services.agentExecutor ? "Ready" : "Unavailable"}`
);

console.log(
  `Workflow engine: ${services.workflowEngine ? "Ready" : "Unavailable"}`
);

console.log(
  `GitHub repository service: ${
    services.githubRepositoryService ? "Ready" : "Unavailable"
  }`
);

console.log(
  `Issue handler: ${
    services.issueHandler ? "Ready" : "Unavailable"
  }`
);

console.log(
  `Issue workflow: ${
    services.issueWorkflow ? "Ready" : "Unavailable"
  }`
);

console.log("\nExecution Safeguards:");

console.log(
  `Agent execution: ${
    services.status.agentExecutionEnabled ? "ENABLED" : "DISABLED"
  }`
);

console.log(`Maximum agent runs: ${config.safeguards.maxAgentRuns}`);
console.log(`Maximum retries: ${config.safeguards.maxAgentRetries}`);
console.log(`Execution timeout: ${config.safeguards.agentTimeoutMs}ms`);

console.log("\n======================================");
console.log(" Orchestrator initialization complete");
console.log("======================================\n");
