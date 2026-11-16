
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
      const result = await this.primary.generate(prompt, options);

      return {
        ...result,
        fallbackUsed: false
      };
    } catch (primaryError) {
      console.error(
        `Primary provider (${this.primary.name}) failed. Trying fallback.`
      );

      try {
        const result = await this.fallback.generate(prompt, options);

        return {
          ...result,
          fallbackUsed: true,
          primaryError: primaryError.message
        };
      } catch (fallbackError) {
        throw new AggregateError(
          [primaryError, fallbackError],
          "Both AI providers failed."
        );
      }
    }
  }
}
