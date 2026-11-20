import { config } from "../config/env.js";
import { retryOperation } from "../utils/retry.js";
import { isRetryableProviderError } from "./providerErrors.js";

export class ProviderManager {
  constructor({ primary, fallback }) {
    if (!primary || typeof primary.generate !== "function") {
      throw new TypeError("A valid primary provider is required.");
    }

    if (!fallback || typeof fallback.generate !== "function") {
      throw new TypeError("A valid fallback provider is required.");
    }

    this.primary = primary;
    this.fallback = fallback;
  }

  async generate(prompt, options = {}) {
    try {
      // Attempt the primary provider, retrying temporary failures.
      const result = await retryOperation(
        () => this.primary.generate(prompt, options),
        {
          maxRetries: config.safeguards.maxAgentRetries,
          shouldRetry: isRetryableProviderError,
        },
      );

      return {
        ...result,
        fallbackUsed: false,
      };
    } catch (primaryError) {
      console.error(
        `Primary provider (${this.primary.name}) failed. Trying fallback.`,
      );

      try {
        // Use the fallback provider if the primary provider fails.
        const result = await retryOperation(
          () => this.fallback.generate(prompt, options),
          {
            maxRetries: config.safeguards.maxAgentRetries,
            shouldRetry: isRetryableProviderError,
          },
        );

        return {
          ...result,
          fallbackUsed: true,
          primaryError: primaryError.message,
        };
      } catch (fallbackError) {
        throw new AggregateError(
          [primaryError, fallbackError],
          "Both AI providers failed.",
        );
      }
    }
  }
}
