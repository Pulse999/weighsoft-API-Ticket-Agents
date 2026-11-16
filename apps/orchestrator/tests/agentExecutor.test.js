
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

import { AgentExecutor } from "../src/orchestrator/agentExecutor.js";
import { resetAgentRuns } from "../src/safeguards/budgetLimiter.js";

describe("Agent Executor", () => {
  beforeEach(() => {
    resetAgentRuns();
  });

  it("should reject execution when the kill switch is disabled", async () => {
    const providerManager = {
      generate: async () => ({
        provider: "OpenAI",
        content: "Test response"
      })
    };

    const executor = new AgentExecutor({ providerManager });

    await assert.rejects(
      executor.execute("Test prompt"),
      /Agent execution is disabled/
    );
  });

  it("should reject an invalid provider manager", () => {
    assert.throws(
      () => new AgentExecutor({ providerManager: null }),
      /valid provider manager/
    );
  });
});
