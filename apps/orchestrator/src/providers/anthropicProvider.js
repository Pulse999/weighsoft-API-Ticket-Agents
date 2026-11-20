import Anthropic from "@anthropic-ai/sdk";

import { AIProvider } from "./providerInterface.js";
import { config } from "../config/env.js";
import { withTimeout } from "../utils/withTimeout.js";

export class AnthropicProvider extends AIProvider {
  constructor({ client, model = "claude-sonnet-5-5" } = {}) {
    super("Anthropic");

    this.model = model;

    this.client =
      client ??
      new Anthropic({
        apiKey: config.providers.anthropicApiKey,
      });
  }

  async generate(prompt, options = {}) {
    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new TypeError("Prompt must be a non-empty string.");
    }

    if (
      options.systemInstructions !== undefined &&
      (typeof options.systemInstructions !== "string" ||
        !options.systemInstructions.trim())
    ) {
      throw new TypeError("System instructions must be a non-empty string.");
    }

    const model = options.model ?? this.model;

    return withTimeout(async (signal) => {
      const request = {
        model,
        max_tokens: options.maxTokens ?? 1024,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      };

      if (options.systemInstructions) {
        request.system = options.systemInstructions;
      }

      const response = await this.client.messages.create(request, { signal });

      const content = response.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("\n");

      return {
        provider: this.name,
        model,
        content,
        usage: response.usage ?? null,
      };
    }, options.timeoutMs ?? config.safeguards.agentTimeoutMs);
  }

  async review(content, options = {}) {
    if (typeof content !== "string" || !content.trim()) {
      throw new TypeError("Content to review must be a non-empty string.");
    }

    const reviewPrompt = `
You are an independent software engineering reviewer.

Review the following output for:
- Correctness
- Security risks
- Missing requirements
- Potential bugs
- Quality improvements

Provide clear findings and recommendations.

Content to review:
${content}
`;

    return this.generate(reviewPrompt, options);
  }
}
