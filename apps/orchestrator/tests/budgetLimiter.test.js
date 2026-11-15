
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

import {
  consumeAgentRun,
  resetAgentRuns,
  getAgentRunCount,
  assertRetryAllowed
} from "../src/safeguards/budgetLimiter.js";

describe("Agent execution budget limiter", () => {
  beforeEach(() => {
    resetAgentRuns();
  });

  it("should count agent executions", () => {
    const result = consumeAgentRun();

    assert.equal(result.executionCount, 1);
    assert.equal(result.remainingRuns, 9);
  });

  it("should reject executions beyond the configured limit", () => {
    for (let i = 0; i < 10; i++) {
      consumeAgentRun();
    }

    assert.throws(
      () => consumeAgentRun(),
      /Maximum agent execution limit reached/
    );
  });

  it("should reset the execution counter", () => {
    consumeAgentRun();
    consumeAgentRun();

    resetAgentRuns();

    assert.equal(getAgentRunCount(), 0);
  });

  it("should allow retries within the configured limit", () => {
    assert.doesNotThrow(() => assertRetryAllowed(0));
    assert.doesNotThrow(() => assertRetryAllowed(1));
  });

  it("should reject retries beyond the configured limit", () => {
    assert.throws(
      () => assertRetryAllowed(2),
      /Maximum agent retry limit reached/
    );
  });

  it("should reject invalid retry counts", () => {
    assert.throws(() => assertRetryAllowed(-1));
    assert.throws(() => assertRetryAllowed(1.5));
  });
});
