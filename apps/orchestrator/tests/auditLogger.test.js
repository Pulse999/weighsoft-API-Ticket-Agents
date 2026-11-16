
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { createAuditLogger } from "../src/logging/auditLogger.js";

describe("Audit Logger", () => {
  it("should create a structured audit record", () => {
    const records = [];

    const logger = createAuditLogger({
      output: (record) => records.push(JSON.parse(record))
    });

    const result = logger.log({
      executionId: "exec-001",
      task: "Build API",
      provider: "OpenAI",
      fallbackUsed: false,
      status: "completed",
      durationMs: 1200
    });

    assert.equal(records.length, 1);
    assert.equal(result.executionId, "exec-001");
    assert.equal(result.task, "Build API");
    assert.equal(result.provider, "OpenAI");
    assert.equal(result.status, "completed");
    assert.equal(result.durationMs, 1200);
    assert.ok(!Number.isNaN(Date.parse(result.timestamp)));
  });

  it("should support failed execution records", () => {
    const logger = createAuditLogger({
      output: () => {}
    });

    const result = logger.log({
      executionId: "exec-002",
      task: "Run tests",
      status: "failed",
      error: "Tests failed"
    });

    assert.equal(result.status, "failed");
    assert.equal(result.error, "Tests failed");
  });

  it("should use defaults for optional fields", () => {
    const logger = createAuditLogger({
      output: () => {}
    });

    const result = logger.log({
      executionId: "exec-003",
      task: "Review code",
      status: "started"
    });

    assert.equal(result.provider, null);
    assert.equal(result.fallbackUsed, false);
    assert.equal(result.durationMs, null);
    assert.equal(result.error, null);
  });

  it("should reject invalid audit statuses", () => {
    const logger = createAuditLogger({
      output: () => {}
    });

    assert.throws(
      () => logger.log({
        executionId: "exec-004",
        task: "Deploy",
        status: "unknown"
      }),
      /Invalid audit event status/
    );
  });

  it("should reject invalid logger output", () => {
    assert.throws(
      () => createAuditLogger({ output: "invalid" }),
      /output must be a function/
    );
  });

  it("should reject invalid audit events", () => {
    const logger = createAuditLogger({
      output: () => {}
    });

    assert.throws(
      () => logger.log(null),
      /valid audit event/
    );
  });
});
