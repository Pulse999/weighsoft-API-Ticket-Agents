
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { config } from "../src/config/env.js";
import { IssueHandler } from "../src/integrations/issueHandler.js";

function createMockRepositoryService(issue = {}) {
  return {
    listAgentIssues: async () => [],
    getIssue: async () => issue
  };
}

describe("GitHub Issue Handler", () => {
  it("should reject an invalid repository service", () => {
    assert.throws(
      () => new IssueHandler({ repositoryService: {} }),
      /valid GitHub repository service/
    );
  });

  it("should retrieve Issues with the agent label", async () => {
    const handler = new IssueHandler({
      repositoryService: createMockRepositoryService()
    });

    const issues = await handler.getAgentIssues();

    assert.deepEqual(issues, []);
  });

  it("should prepare a valid labelled Issue", async () => {
    const mockIssue = {
      number: 3,
      title: "test: verify agentic issue detection",
      body: "This is a read-only integration test.",
      state: "open",
      labels: [{ name: "agent" }],
      html_url: "https://github.com/example/repo/issues/3"
    };

    const handler = new IssueHandler({
      repositoryService: createMockRepositoryService(mockIssue)
    });

    const result = await handler.prepareIssue(3);

    assert.deepEqual(result, {
      number: 3,
      title: mockIssue.title,
      description: mockIssue.body,
      labels: ["agent"],
      url: mockIssue.html_url,
      state: "open"
    });
  });

  it("should support labels represented as strings", async () => {
    const mockIssue = {
      number: 4,
      title: "Test issue",
      body: null,
      state: "open",
      labels: ["agent"],
      html_url: "https://github.com/example/repo/issues/4"
    };

    const handler = new IssueHandler({
      repositoryService: createMockRepositoryService(mockIssue)
    });

    const result = await handler.prepareIssue(4);

    assert.equal(result.description, "");
    assert.deepEqual(result.labels, ["agent"]);
  });

  it("should reject invalid Issue numbers", async () => {
    const handler = new IssueHandler({
      repositoryService: createMockRepositoryService()
    });

    await assert.rejects(
      handler.prepareIssue(0),
      /positive integer/
    );
  });

  it("should reject closed Issues", async () => {
    const handler = new IssueHandler({
      repositoryService: createMockRepositoryService({
        number: 3,
        state: "closed",
        labels: [{ name: "agent" }]
      })
    });

    await assert.rejects(
      handler.prepareIssue(3),
      /Only open Issues/
    );
  });

  it("should reject Issues without the agent label", async () => {
    const handler = new IssueHandler({
      repositoryService: createMockRepositoryService({
        number: 3,
        state: "open",
        labels: [{ name: "bug" }]
      })
    });

    await assert.rejects(
      handler.prepareIssue(3),
      /agent.*label/
    );
  });
});
