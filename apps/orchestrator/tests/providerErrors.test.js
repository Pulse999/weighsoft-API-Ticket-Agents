
import test from "node:test";
import assert from "node:assert/strict";
import { isRetryableProviderError } from "../src/providers/providerErrors.js";

test("does not retry authentication and invalid-request errors", () => {
  for (const status of [400, 401, 403, 404, 422]) {
    assert.equal(
      isRetryableProviderError({ status }),
      false,
      `HTTP ${status} should not be retried`
    );
  }
});

test("retries rate-limit errors", () => {
  assert.equal(isRetryableProviderError({ status: 429 }), true);
});

test("retries temporary server errors", () => {
  for (const status of [500, 502, 503, 599]) {
    assert.equal(isRetryableProviderError({ status }), true);
  }
});

test("supports statusCode as an alternative status property", () => {
  assert.equal(isRetryableProviderError({ statusCode: 503 }), true);
});

test("retries temporary network errors", () => {
  for (const code of [
    "ECONNRESET",
    "ECONNREFUSED",
    "ETIMEDOUT",
    "EAI_AGAIN"
  ]) {
    assert.equal(isRetryableProviderError({ code }), true);
  }
});

test("retries explicitly named timeout errors", () => {
  assert.equal(
    isRetryableProviderError({ name: "TimeoutError" }),
    true
  );
});

test("does not retry unknown errors", () => {
  assert.equal(isRetryableProviderError(new Error("Something went wrong")), false);
});
