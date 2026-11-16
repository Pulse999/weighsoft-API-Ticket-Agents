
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

  it("should reject an invalid execution guard", () => {
    assert.throws(
      () => new AgentExecutor({
        providerManager: { generate: async () => ({}) },
        executionGuard: true
      }),
      /valid execution guard/
    );
  });

  it("should reject an invalid budget consumer", () => {
    assert.throws(
      () => new AgentExecutor({
        providerManager: { generate: async () => ({}) },
        budgetConsumer: true
      }),
      /valid budget consumer/
    );
  });

  it("should execute successfully and return budget information", async () => {
    let providerCalls = 0;
    let budgetCalls = 0;

    const providerManager = {
      generate: async (prompt) => {
        providerCalls++;

        return {
          provider: "OpenAI",
          content: `Response to: ${prompt}`
        };
      }
    };

    const executor = new AgentExecutor({
      providerManager,
      executionGuard: () => {},
      budgetConsumer: () => {
        budgetCalls++;

        return {
          executionCount: 1,
          remainingRuns: 9
        };
      }
    });

    const result = await executor.execute("Explain CI/CD.");

    assert.equal(providerCalls, 1);
    assert.equal(budgetCalls, 1);
    assert.equal(result.provider, "OpenAI");
    assert.equal(result.content, "Response to: Explain CI/CD.");
    assert.deepEqual(result.execution, {
      executionCount: 1,
      remainingRuns: 9
    });
  });

  it("should not call the provider when the execution guard rejects", async () => {
    let providerCalls = 0;
    let budgetCalls = 0;

    const executor = new AgentExecutor({
      providerManager: {
        generate: async () => {
          providerCalls++;
          return {};
        }
      },
      executionGuard: () => {
        throw new Error("Execution blocked");
      },
      budgetConsumer: () => {
        budgetCalls++;
        return { executionCount: 1, remainingRuns: 9 };
      }
    });

    await assert.rejects(
      executor.execute("Test prompt"),
      /Execution blocked/
    );

    assert.equal(providerCalls, 0);
    assert.equal(budgetCalls, 0);
  });

  it("should consume budget even when the provider fails", async () => {
    let budgetCalls = 0;

    const executor = new AgentExecutor({
      providerManager: {
        generate: async () => {
          throw new Error("Provider unavailable");
        }
      },
      executionGuard: () => {},
      budgetConsumer: () => {
        budgetCalls++;

        return {
          executionCount: 1,
          remainingRuns: 9
        };
      }
    });

    await assert.rejects(
      executor.execute("Test prompt"),
      /Provider unavailable/
    );

    assert.equal(budgetCalls, 1);
  });
});
