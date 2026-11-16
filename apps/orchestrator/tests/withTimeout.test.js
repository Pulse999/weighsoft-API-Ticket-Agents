import { isRetryableProviderError } from "../src/providers/providerErrors.js";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { withTimeout } from "../src/utils/withTimeout.js";

describe("Operation timeout utility", () => {
  it("should return the result when an operation succeeds", async () => {
    const result = await withTimeout(
      async () => "Operation completed",
      1000
    );

    assert.equal(result, "Operation completed");
  });

  it("should reject when an operation exceeds the timeout", async () => {
    await assert.rejects(
      withTimeout(
        () => new Promise((resolve) => setTimeout(resolve, 200)),
        20
      ),
      /Operation timed out/
    );
  });

  it("should abort the operation when the timeout expires", async () => {
    let wasAborted = false;

    await assert.rejects(
      withTimeout(
        (signal) =>
          new Promise((resolve) => {
            signal.addEventListener("abort", () => {
              wasAborted = true;
              resolve();
            });
          }),
        20
      ),
      /Operation timed out/
    );

    assert.equal(wasAborted, true);
  });

  it("should reject invalid timeout values", async () => {
    await assert.rejects(
      withTimeout(async () => "test", 0),
      /Timeout must be a positive integer/
    );

    await assert.rejects(
      withTimeout(async () => "test", -100),
      /Timeout must be a positive integer/
    );
  });

  it("should reject invalid operations", async () => {
    await assert.rejects(
      withTimeout("not a function", 1000),
      /Operation must be a function/
    );
  });

  it("should propagate errors from the operation", async () => {
    await assert.rejects(
      withTimeout(
        async () => {
          throw new Error("Provider request failed");
        },
        1000
      ),
      /Provider request failed/
    );
  });
});


it("should produce a retryable TimeoutError", async () => {
  await assert.rejects(
    withTimeout(
      () => new Promise(() => {}),
      10
    ),
    (error) => {
      assert.equal(error.name, "TimeoutError");
      assert.equal(isRetryableProviderError(error), true);
      return true;
    }
  );
});
