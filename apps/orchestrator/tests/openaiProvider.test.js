
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { OpenAIProvider } from "../src/providers/openaiProvider.js";

function createMockClient() {
  return {
    responses: {
      create: async (request, options) => ({
        output_text: `Mock response for: ${request.input}`,
        usage: {
          input_tokens: 10,
          output_tokens: 20,
          total_tokens: 30
        }
      })
    }
  };
}

describe("OpenAI Provider", () => {
  it("should identify itself as OpenAI", () => {
    const provider = new OpenAIProvider({
      client: createMockClient()
    });

    assert.equal(provider.name, "OpenAI");
  });

  it("should generate a response", async () => {
    const provider = new OpenAIProvider({
      client: createMockClient()
    });

    const result = await provider.generate("Explain CI/CD.");

    assert.equal(result.provider, "OpenAI");
    assert.equal(result.model, "gpt-4.1-mini");
    assert.match(result.content, /Explain CI\/CD/);
    assert.equal(result.usage.total_tokens, 30);
  });

  it("should support a custom model", async () => {
    const provider = new OpenAIProvider({
      client: createMockClient(),
      model: "custom-model"
    });

    const result = await provider.generate("Hello");

    assert.equal(result.model, "custom-model");
  });

  it("should reject empty prompts", async () => {
    const provider = new OpenAIProvider({
      client: createMockClient()
    });

    await assert.rejects(
      provider.generate(""),
      /non-empty string/
    );
  });

  it("should review supplied content", async () => {
    const provider = new OpenAIProvider({
      client: createMockClient()
    });

    const result = await provider.review("Review this code.");

    assert.equal(result.provider, "OpenAI");
    assert.match(result.content, /independent software engineering reviewer/i);
  });

  it("should reject empty review content", async () => {
    const provider = new OpenAIProvider({
      client: createMockClient()
    });

    await assert.rejects(
      provider.review(""),
      /non-empty string/
    );
  });
});
