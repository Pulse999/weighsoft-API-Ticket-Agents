
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { retryOperation } from "../src/utils/retry.js";

describe("Retry utility", () => {
  it("should return the result when the first attempt succeeds", async () => {
    const result = await retryOperation(
      async () => "Success",
      { delayMs: 0 }
    );

    assert.equal(result, "Success");
  });

  it("should retry a failed operation and eventually succeed", async () => {
    let attempts = 0;

    const result = await retryOperation(
      async () => {
        attempts++;

        if (attempts < 3) {
          throw new Error("Temporary failure");
        }

        return "Recovered";
      },
      { maxRetries: 2, delayMs: 0 }
    );

    assert.equal(result, "Recovered");
    assert.equal(attempts, 3);
  });

  it("should reject after all retry attempts are exhausted", async () => {
    let attempts = 0;

    await assert.rejects(
      retryOperation(
        async () => {
          attempts++;
          throw new Error("Service unavailable");
        },
        { maxRetries: 2, delayMs: 0 }
      ),
      /Service unavailable/
    );

    assert.equal(attempts, 3);
  });

  it("should not retry errors classified as non-retryable", async () => {
    let attempts = 0;

    await assert.rejects(
      retryOperation(
        async () => {
          attempts++;
          throw new Error("Invalid API key");
        },
        {
          maxRetries: 3,
          delayMs: 0,
          shouldRetry: () => false
        }
      ),
      /Invalid API key/
    );

    assert.equal(attempts, 1);
  });

  it("should reject invalid retry configuration", async () => {
    await assert.rejects(
      retryOperation(async () => "test", { maxRetries: -1 }),
      /maxRetries/
    );

    await assert.rejects(
      retryOperation(async () => "test", { delayMs: -1 }),
      /delayMs/
    );
  });

  it("should reject when the operation is not a function", async () => {
    await assert.rejects(
      retryOperation("not a function"),
      /Operation must be a function/
    );
  });
});
