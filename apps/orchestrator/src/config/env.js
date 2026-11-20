
import "dotenv/config";

function getNumber(name, defaultValue, minimum = 1) {
  const value = Number(process.env[name] ?? defaultValue);

  if (!Number.isInteger(value) || value < minimum) {
    throw new Error(
      `${name} must be an integer of at least ${minimum}.`
    );
  }

  return value;
}

const agentEnabled = process.env.AGENT_ENABLED ?? "false";

if (!["true", "false"].includes(agentEnabled.toLowerCase())) {
  throw new Error("AGENT_ENABLED must be true or false.");
}

export const config = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: getNumber("PORT", 4000),
  agentEnabled: agentEnabled.toLowerCase() === "true",

  github: {
    token: process.env.GITHUB_TOKEN ?? "",
    owner: process.env.GITHUB_OWNER ?? "",
    repo: process.env.GITHUB_REPO ?? ""
  },

  providers: {
    openaiApiKey: process.env.OPENAI_API_KEY ?? "",
    anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? ""
  },

  safeguards: {
    maxAgentRuns: getNumber("MAX_AGENT_RUNS", 10),
    maxAgentRetries: getNumber("MAX_AGENT_RETRIES", 2, 0),
    agentTimeoutMs: getNumber("AGENT_TIMEOUT_MS", 60000)
  },

  logLevel: process.env.LOG_LEVEL ?? "info"
});
