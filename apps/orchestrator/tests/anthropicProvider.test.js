
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { AnthropicProvider } from "../src/providers/anthropicProvider.js";

function createMockClient() {
  return {
    messages: {
      create: async (request, options) => ({
        content: [
          {
            type: "text",
            text: `Mock response for: ${request.messages[0].content}`
          }
        ],
        usage: {
          input_tokens: 10,
          output_tokens: 20
        }
      })
    }
  };
}

describe("Anthropic Provider", () => {
  it("should identify itself as Anthropic", () => {
    const provider = new AnthropicProvider({
      client: createMockClient()
    });

    assert.equal(provider.name, "Anthropic");
  });

  it("should generate a response", async () => {
    const provider = new AnthropicProvider({
      client: createMockClient()
    });

    const result = await provider.generate("Explain CI/CD.");

    assert.equal(result.provider, "Anthropic");
    assert.equal(result.model, "claude-sonnet-4-5");
    assert.match(result.content, /Explain CI\/CD/);
    assert.equal(result.usage.input_tokens, 10);
  });

  it("should support a custom model", async () => {
    const provider = new AnthropicProvider({
      client: createMockClient(),
      model: "custom-model"
    });

    const result = await provider.generate("Hello");

    assert.equal(result.model, "custom-model");
  });

  it("should reject empty prompts", async () => {
    const provider = new AnthropicProvider({
      client: createMockClient()
    });

    await assert.rejects(
      provider.generate(""),
      /non-empty string/
    );
  });

  it("should review supplied content", async () => {
    const provider = new AnthropicProvider({
      client: createMockClient()
    });

    const result = await provider.review("Review this code.");

    assert.equal(result.provider, "Anthropic");
    assert.match(
      result.content,
      /independent software engineering reviewer/i
    );
  });

  it("should reject empty review content", async () => {
    const provider = new AnthropicProvider({
      client: createMockClient()
    });

    await assert.rejects(
      provider.review(""),
      /non-empty string/
    );
  });
});
