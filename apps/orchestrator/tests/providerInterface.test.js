
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { AIProvider } from "../src/providers/providerInterface.js";

class TestProvider extends AIProvider {
  async generate() {
    return "Generated response";
  }

  async review() {
    return "Review completed";
  }
}

describe("AI Provider Interface", () => {
  it("should prevent direct instantiation", () => {
    assert.throws(
      () => new AIProvider("Base Provider"),
      /cannot be instantiated directly/
    );
  });

  it("should require a provider name", () => {
    const provider = new TestProvider("Test Provider");

    assert.equal(provider.name, "Test Provider");
  });

  it("should require subclasses to implement generate()", async () => {
    class IncompleteProvider extends AIProvider {}

    const provider = new IncompleteProvider("Incomplete Provider");

    await assert.rejects(
      provider.generate(),
      /must implement the generate\(\) method/
    );
  });

  it("should require subclasses to implement review()", async () => {
    class IncompleteProvider extends AIProvider {}

    const provider = new IncompleteProvider("Incomplete Provider");

    await assert.rejects(
      provider.review(),
      /must implement the review\(\) method/
    );
  });

  it("should allow a provider to generate responses", async () => {
    const provider = new TestProvider("Test Provider");

    const result = await provider.generate();

    assert.equal(result, "Generated response");
  });

  it("should allow a provider to review responses", async () => {
    const provider = new TestProvider("Test Provider");

    const result = await provider.review();

    assert.equal(result, "Review completed");
  });
});
