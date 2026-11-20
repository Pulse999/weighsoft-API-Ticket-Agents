
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  GitHubRepositoryService
} from "../src/integrations/githubRepositoryService.js";

function createMockGitHubClient() {
  const calls = {
    getRepository: [],
    listIssues: [],
    getIssue: []
  };

  const repository = {
    name: "weighsoft-API-Ticket-Agents",
    full_name: "Pulse999/weighsoft-API-Ticket-Agents",
    private: true
  };

  const issues = [
    {
      number: 1,
      title: "Add input validation",
      labels: [{ name: "agent" }]
    },
    {
      number: 2,
      title: "Fix calculation error",
      labels: [{ name: "bug" }]
    },
    {
      number: 3,
      title: "Add authentication",
      pull_request: {
        url: "https://api.github.com/repos/example/pulls/3"
      }
    }
  ];

  const client = {
    rest: {
      repos: {
        async get(params) {
          calls.getRepository.push(params);

          return { data: repository };
        }
      },

      issues: {
        async listForRepo(params) {
          calls.listIssues.push(params);

          return { data: issues };
        },

        async get(params) {
          calls.getIssue.push(params);

          return {
            data: {
              number: params.issue_number,
              title: "Add input validation"
            }
          };
        }
      }
    }
  };

  return { client, calls, repository, issues };
}

describe("GitHub Repository Service", () => {
  it("should reject an invalid GitHub client", () => {
    assert.throws(
      () => new GitHubRepositoryService({
        client: {}
      }),
      /valid GitHub client/
    );
  });

  it("should retrieve repository information", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    const result = await service.getRepository({
      owner: "Pulse999",
      repo: "weighsoft-API-Ticket-Agents"
    });

    assert.equal(result.name, mock.repository.name);
    assert.equal(result.private, true);

    assert.equal(mock.calls.getRepository.length, 1);
  });

  it("should reject invalid repository details", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    await assert.rejects(
      service.getRepository({
        owner: "",
        repo: "weighsoft-API-Ticket-Agents"
      }),
      /repository owner and name/
    );
  });

  it("should list open issues and exclude pull requests", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    const result = await service.listOpenIssues({
      owner: "Pulse999",
      repo: "weighsoft-API-Ticket-Agents"
    });

    assert.equal(result.length, 2);

    assert.equal(
      result.some((item) => item.pull_request),
      false
    );

    assert.equal(
      mock.calls.listIssues[0].state,
      "open"
    );
  });

  it("should filter issues using labels", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    await service.listOpenIssues({
      owner: "Pulse999",
      repo: "weighsoft-API-Ticket-Agents",
      labels: ["agent", "bug"]
    });

    assert.equal(
      mock.calls.listIssues[0].labels,
      "agent,bug"
    );
  });

  it("should reject invalid pagination values", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    await assert.rejects(
      service.listOpenIssues({
        owner: "Pulse999",
        repo: "weighsoft-API-Ticket-Agents",
        perPage: 101
      }),
      /perPage must be/
    );
  });

  it("should retrieve a specific issue", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    const result = await service.getIssue({
      owner: "Pulse999",
      repo: "weighsoft-API-Ticket-Agents",
      issueNumber: 1
    });

    assert.equal(result.number, 1);
    assert.equal(
      mock.calls.getIssue[0].issue_number,
      1
    );
  });

  it("should reject invalid issue numbers", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    await assert.rejects(
      service.getIssue({
        owner: "Pulse999",
        repo: "weighsoft-API-Ticket-Agents",
        issueNumber: 0
      }),
      /positive integer/
    );
  });

  it("should retrieve issues assigned to the agent label", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    await service.listAgentIssues({
      owner: "Pulse999",
      repo: "weighsoft-API-Ticket-Agents"
    });

    assert.equal(
      mock.calls.listIssues[0].labels,
      "agent"
    );
  });

  it("should reject an empty agent label", async () => {
    const mock = createMockGitHubClient();

    const service = new GitHubRepositoryService({
      client: mock.client
    });

    await assert.rejects(
      service.listAgentIssues({
        owner: "Pulse999",
        repo: "weighsoft-API-Ticket-Agents",
        agentLabel: ""
      }),
      /Agent label must be/
    );
  });
});
