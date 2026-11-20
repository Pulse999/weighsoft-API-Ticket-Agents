
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  assertAgentExecutionEnabled,
  isAgentExecutionEnabled
} from "../src/safeguards/agentGuard.js";

describe("Agent execution safeguards", () => {
  it("should report that agent execution is disabled", () => {
    assert.equal(isAgentExecutionEnabled(), false);
  });

  it("should block execution when the kill switch is disabled", () => {
    assert.throws(
      () => assertAgentExecutionEnabled(),
      /Agent execution is disabled/
    );
  });
});
