
import { config } from "../config/env.js";

let executionCount = 0;

export function consumeAgentRun() {
  if (executionCount >= config.safeguards.maxAgentRuns) {
    throw new Error("Maximum agent execution limit reached.");
  }

  executionCount += 1;

  return {
    executionCount,
    remainingRuns:
      config.safeguards.maxAgentRuns - executionCount
  };
}

export function resetAgentRuns() {
  executionCount = 0;
}

export function getAgentRunCount() {
  return executionCount;
}

export function assertRetryAllowed(retryCount) {
  if (
    !Number.isInteger(retryCount) ||
    retryCount < 0 ||
    retryCount >= config.safeguards.maxAgentRetries
  ) {
    throw new Error("Maximum agent retry limit reached.");
  }
}
