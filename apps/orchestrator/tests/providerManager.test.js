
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
