
import { config } from "../src/config/env.js";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { ProviderManager } from "../src/providers/providerManager.js";

function createProvider(name, behaviour) {
  return {
    name,
    generate: async (prompt) => {
      if (behaviour === "fail") {
        throw new Error(`${name} request failed`);
      }

      return {
        provider: name,
        content: `Response from ${name}: ${prompt}`
      };
    }
  };
}

describe("AI Provider Manager", () => {
  it("should use the primary provider when successful", async () => {
    const manager = new ProviderManager({
      primary: createProvider("OpenAI", "success"),
      fallback: createProvider("Anthropic", "success")
    });

    const result = await manager.generate("Explain CI/CD.");

    assert.equal(result.provider, "OpenAI");
    assert.equal(result.fallbackUsed, false);
  });

  it("should use the fallback when the primary provider fails", async () => {
    const manager = new ProviderManager({
      primary: createProvider("OpenAI", "fail"),
      fallback: createProvider("Anthropic", "success")
    });

    const result = await manager.generate("Explain CI/CD.");

    assert.equal(result.provider, "Anthropic");
    assert.equal(result.fallbackUsed, true);
    assert.equal(result.primaryError, "OpenAI request failed");
  });

  it("should retry the primary provider after a rate-limit error", async () => {
    let primaryCalls = 0;
    let fallbackCalls = 0;

    const primary = {
      name: "OpenAI",
      generate: async () => {
        primaryCalls++;

        if (primaryCalls === 1) {
          const error = new Error("Rate limit exceeded");
          error.status = 429;
          throw error;
        }

        return {
          provider: "OpenAI",
          content: "Successful response"
        };
      }
    };

    const fallback = {
      name: "Anthropic",
      generate: async () => {
        fallbackCalls++;
        return {
          provider: "Anthropic",
          content: "Fallback response"
        };
      }
    };

    const manager = new ProviderManager({ primary, fallback });
    const result = await manager.generate("Explain CI/CD.");

    assert.equal(primaryCalls, 2);
    assert.equal(fallbackCalls, 0);
    assert.equal(result.provider, "OpenAI");
    assert.equal(result.fallbackUsed, false);
  });

  it("should try fallback only after primary retries are exhausted", async () => {
    let primaryCalls = 0;
    let fallbackCalls = 0;

    const primary = {
      name: "OpenAI",
      generate: async () => {
        primaryCalls++;

        const error = new Error("Rate limit exceeded");
        error.status = 429;
        throw error;
      }
    };

    const fallback = {
      name: "Anthropic",
      generate: async () => {
        fallbackCalls++;
        return {
          provider: "Anthropic",
          content: "Fallback response"
        };
      }
    };

    const manager = new ProviderManager({ primary, fallback });
    const result = await manager.generate("Explain CI/CD.");

    assert.equal(
      primaryCalls,
      config.safeguards.maxAgentRetries + 1
    );
    assert.equal(fallbackCalls, 1);
    assert.equal(result.provider, "Anthropic");
    assert.equal(result.fallbackUsed, true);
  });

  it("should not retry the primary provider after an authentication error", async () => {
    let primaryCalls = 0;
    let fallbackCalls = 0;

    const primary = {
      name: "OpenAI",
      generate: async () => {
        primaryCalls++;

        const error = new Error("Invalid API key");
        error.status = 401;
        throw error;
      }
    };

    const fallback = {
      name: "Anthropic",
      generate: async () => {
        fallbackCalls++;
        return {
          provider: "Anthropic",
          content: "Fallback response"
        };
      }
    };

    const manager = new ProviderManager({ primary, fallback });
    const result = await manager.generate("Explain CI/CD.");

    assert.equal(primaryCalls, 1);
    assert.equal(fallbackCalls, 1);
    assert.equal(result.provider, "Anthropic");
    assert.equal(result.fallbackUsed, true);
  });

  it("should report failure when both providers fail", async () => {
    const manager = new ProviderManager({
      primary: createProvider("OpenAI", "fail"),
      fallback: createProvider("Anthropic", "fail")
    });

    await assert.rejects(
      manager.generate("Explain CI/CD."),
      (error) => {
        assert.ok(error instanceof AggregateError);
        assert.equal(error.errors.length, 2);
        assert.equal(error.message, "Both AI providers failed.");
        return true;
      }
    );
  });

  it("should reject a missing primary provider", () => {
    assert.throws(
      () => new ProviderManager({
        fallback: createProvider("Anthropic", "success")
      }),
      /valid primary provider/
    );
  });

  it("should reject a missing fallback provider", () => {
    assert.throws(
      () => new ProviderManager({
        primary: createProvider("OpenAI", "success")
      }),
      /valid fallback provider/
    );
  });
});
