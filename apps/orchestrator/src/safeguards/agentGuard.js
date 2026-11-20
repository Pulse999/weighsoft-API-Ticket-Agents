import { config } from "../config/env.js";

export function assertAgentExecutionEnabled() {
  if (!config.agentEnabled) {
    throw new Error(
      "Agent execution is disabled. Set AGENT_ENABLED=true to enable it."
    );
  }
}

export function isAgentExecutionEnabled() {
  return config.agentEnabled;
}
