
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { WorkflowEngine } from "../src/orchestrator/workflowEngine.js";

function createMockExecutor(responses = {}) {
  const calls = [];

  return {
    calls,

    async execute(prompt, options) {
      calls.push({ prompt, options });

      const response = responses[options.task];

      if (Array.isArray(response)) {
        return { content: response.shift() };
      }

      if (typeof response === "function") {
        return { content: await response() };
      }

      return {
        content: response ?? `Completed ${options.task}`,
      };
    },
  };
}

function createMockReviewer(executor) {
  const calls = [];

  return {
    calls,

    async review(prompt, options) {
      calls.push({ prompt, options });

      return executor.execute(prompt, {
        ...options,
        task: "review",
      });
    },
  };
}

describe("SDLC Workflow Engine", () => {
  it("should define all seven SDLC phases", () => {
    const executor = createMockExecutor();

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer: createMockReviewer(executor),
    });

    assert.deepEqual(engine.getPhases(), [
      "requirements",
      "design",
      "build",
      "test",
      "review",
      "deploy",
      "maintain",
    ]);
  });

  it("should reject empty project requirements", async () => {
    const executor = createMockExecutor();

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer: createMockReviewer(executor),
    });

    await assert.rejects(engine.run(""), /non-empty string/);
  });

  it("should execute all phases when review and deployment are approved", async () => {
    const executor = createMockExecutor({
      review: JSON.stringify({
        decision: "approved",
        feedback: "All requirements are satisfied.",
      }),
    });

    const reviewer = createMockReviewer(executor);

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer,
      approvalGate: async () => true,
    });

    const result = await engine.run("Build a Weigh Ticket REST API.");

    assert.equal(result.status, "completed");
    assert.equal(result.history.length, 7);
    assert.equal(executor.calls.length, 7);
    assert.equal(reviewer.calls.length, 1);

    assert.deepEqual(
      result.history.map((entry) => entry.phase),
      [
        "requirements",
        "design",
        "build",
        "test",
        "review",
        "deploy",
        "maintain",
      ],
    );
  });

  it("should stop and await approval before deployment", async () => {
    const executor = createMockExecutor({
      review: JSON.stringify({
        decision: "approved",
        feedback: "The implementation meets the requirements.",
      }),
    });

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer: createMockReviewer(executor),
      approvalGate: async () => false,
    });

    const result = await engine.run("Build a Weigh Ticket REST API.");

    assert.equal(result.status, "awaiting_approval");
    assert.equal(result.currentPhase, "deploy");

    assert.equal(
      result.history.some((entry) => entry.phase === "deploy"),
      false,
    );
  });

  it("should repeat build and test when review requests changes", async () => {
    const executor = createMockExecutor({
      review: [
        JSON.stringify({
          decision: "changes_requested",
          feedback: "Add validation for negative weights.",
        }),
        JSON.stringify({
          decision: "approved",
          feedback: "The changes are satisfactory.",
        }),
      ],
    });

    const reviewer = createMockReviewer(executor);

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer,
      approvalGate: async () => true,
    });

    const result = await engine.run("Build a Weigh Ticket REST API.");

    assert.equal(result.status, "completed");
    assert.equal(result.reviewCycles, 1);
    assert.equal(reviewer.calls.length, 2);

    assert.equal(
      executor.calls.filter((call) => call.options.task === "build").length,
      2,
    );

    assert.equal(
      executor.calls.filter((call) => call.options.task === "test").length,
      2,
    );
  });

  it("should stop when the review cycle limit is reached", async () => {
    const executor = createMockExecutor({
      review: [
        JSON.stringify({
          decision: "changes_requested",
          feedback: "More improvements needed.",
        }),
      ],
    });

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer: createMockReviewer(executor),
      maxReviewCycles: 0,
    });

    const result = await engine.run("Build a Weigh Ticket REST API.");

    assert.equal(result.status, "review_limit_reached");
    assert.equal(result.currentPhase, "review");
    assert.equal(result.reviewCycles, 0);
  });

  it("should fail when the review response is invalid JSON", async () => {
    const executor = createMockExecutor({
      review: "The implementation looks good.",
    });

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer: createMockReviewer(executor),
    });

    const result = await engine.run("Build a Weigh Ticket REST API.");

    assert.equal(result.status, "failed");
    assert.match(result.error, /valid JSON/);
  });

  it("should reject an invalid agent executor", () => {
    assert.throws(
      () =>
        new WorkflowEngine({
          agentExecutor: {},
          reviewer: { review: async () => ({ content: "{}" }) },
        }),
      /valid agent executor/,
    );
  });

  it("should reject a missing independent reviewer", () => {
    assert.throws(
      () =>
        new WorkflowEngine({
          agentExecutor: createMockExecutor(),
        }),
      /valid independent reviewer/,
    );
  });

  it("should instruct the reviewer to return JSON", async () => {
    const executor = createMockExecutor({
      review: JSON.stringify({
        decision: "approved",
        feedback: "Requirements satisfied.",
      }),
    });

    const reviewer = createMockReviewer(executor);

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer,
      approvalGate: async () => true,
    });

    await engine.run("Build a Weigh Ticket REST API.");

    const reviewCall = reviewer.calls[0];

    assert.ok(reviewCall);

    assert.match(reviewCall.options.systemInstructions, /valid JSON only/i);
    assert.match(reviewCall.options.systemInstructions, /changes_requested/);
    assert.match(reviewCall.prompt, /projectRequirements/);
    assert.doesNotMatch(reviewCall.prompt, /valid JSON only/i);
  });

  it("should reject an invalid review decision", async () => {
    const executor = createMockExecutor({
      review: JSON.stringify({
        decision: "maybe",
        feedback: "Unclear review.",
      }),
    });

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer: createMockReviewer(executor),
    });

    const result = await engine.run("Build a Weigh Ticket REST API.");

    assert.equal(result.status, "failed");
    assert.match(result.error, /Review response must contain/);
  });

  it("should pass review feedback into the next build phase", async () => {
    const executor = createMockExecutor({
      review: [
        JSON.stringify({
          decision: "changes_requested",
          feedback: "Add validation for negative weights.",
        }),
        JSON.stringify({
          decision: "approved",
          feedback: "Validation is now correct.",
        }),
      ],
    });

    const engine = new WorkflowEngine({
      agentExecutor: executor,
      reviewer: createMockReviewer(executor),
      approvalGate: async () => true,
    });

    const result = await engine.run("Build a Weigh Ticket REST API.");

    assert.equal(result.status, "completed");

    const buildCalls = executor.calls.filter(
      (call) => call.options.task === "build",
    );

    assert.equal(buildCalls.length, 2);

    assert.match(buildCalls[1].prompt, /Add validation for negative weights/);
  });
});
