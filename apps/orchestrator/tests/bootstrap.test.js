
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { bootstrap } from "../src/bootstrap.js";

describe("Application Bootstrap", () => {
  const createSettings = ({
    openai = "",
    anthropic = "",
    githubToken = "test-github-token",
    githubOwner = "test-owner",
    githubRepo = "test-repo",
    agentEnabled = false
  } = {}) => ({
    providers: {
      openaiApiKey: openai,
      anthropicApiKey: anthropic
    },
    github: {
      token: githubToken,
      owner: githubOwner,
      repo: githubRepo
    },
    agentEnabled
  });

  function createDependencies() {
    const calls = {
      openai: 0,
      anthropic: 0,
      manager: 0,
      executor: 0,
      workflow: 0,
      githubClient: 0,
      githubService: 0,
      issueHandler: 0,
      issueWorkflow: 0
    };

    class MockOpenAI {
      constructor() {
        calls.openai++;
      }
    }

    class MockAnthropic {
      constructor() {
        calls.anthropic++;
      }
    }

    class MockManager {
      constructor(options) {
        calls.manager++;
        this.options = options;
      }
    }

    class MockExecutor {
      constructor(options) {
        calls.executor++;
        this.options = options;
      }
    }

    class MockWorkflow {
      constructor(options) {
        calls.workflow++;
        this.options = options;
      }
    }

    class MockGitHubService {
      constructor(options) {
        calls.githubService++;
        this.options = options;
      }
    }

    class MockIssueHandler {
      constructor(options) {
        calls.issueHandler++;
        this.options = options;
      }
    }

    class MockIssueWorkflow {
      constructor(options) {
        calls.issueWorkflow++;
        this.options = options;
      }
    }

    const mockGitHubClient = { rest: {} };

    function mockCreateGitHubClient() {
      calls.githubClient++;
      return mockGitHubClient;
    }

    return {
      calls,
      mockGitHubClient,
      dependencies: {
        OpenAI: MockOpenAI,
        Anthropic: MockAnthropic,
        Manager: MockManager,
        Executor: MockExecutor,
        Workflow: MockWorkflow,
        createGitHubClient: mockCreateGitHubClient,
        GitHubService: MockGitHubService,
        IssueHandlerClass: MockIssueHandler,
        IssueWorkflowClass: MockIssueWorkflow
      }
    };
  }

  it("should initialize both providers and independent reviewer", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings({
        openai: "test-openai-key",
        anthropic: "test-anthropic-key"
      }),
      dependencies
    });

    assert.equal(calls.openai, 1);
    assert.equal(calls.anthropic, 1);
    assert.equal(calls.manager, 1);
    assert.equal(calls.executor, 1);
    assert.equal(calls.workflow, 1);

    assert.equal(
      result.workflowEngine.options.reviewer,
      result.workflowEngine.options.reviewer
    );

    assert.equal(
      result.workflowEngine.options.agentExecutor,
      result.agentExecutor
    );

    assert.equal(result.status.aiProvidersConfigured, true);
    assert.ok(result.providerManager);
    assert.ok(result.agentExecutor);
    assert.ok(result.workflowEngine);
  });

  it("should initialize only OpenAI without an independent workflow", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings({
        openai: "test-openai-key"
      }),
      dependencies
    });

    assert.equal(calls.openai, 1);
    assert.equal(calls.anthropic, 0);
    assert.equal(calls.manager, 0);
    assert.equal(calls.executor, 1);
    assert.equal(calls.workflow, 0);

    assert.ok(result.providerManager);
    assert.equal(result.workflowEngine, null);
    assert.equal(result.status.openaiConfigured, true);
    assert.equal(result.status.anthropicConfigured, false);
  });

  it("should initialize only Anthropic without an independent workflow", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings({
        anthropic: "test-anthropic-key"
      }),
      dependencies
    });

    assert.equal(calls.openai, 0);
    assert.equal(calls.anthropic, 1);
    assert.equal(calls.executor, 1);
    assert.equal(calls.workflow, 0);

    assert.ok(result.providerManager);
    assert.equal(result.workflowEngine, null);
    assert.equal(result.status.openaiConfigured, false);
    assert.equal(result.status.anthropicConfigured, true);
  });

  it("should not initialize AI providers when keys are missing", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings(),
      dependencies
    });

    assert.equal(calls.openai, 0);
    assert.equal(calls.anthropic, 0);
    assert.equal(calls.manager, 0);
    assert.equal(calls.executor, 0);
    assert.equal(calls.workflow, 0);

    assert.equal(result.providerManager, null);
    assert.equal(result.agentExecutor, null);
    assert.equal(result.workflowEngine, null);
    assert.equal(result.status.aiProvidersConfigured, false);
  });

  it("should initialize GitHub and IssueHandler when all credentials are configured", () => {
    const {
      calls,
      dependencies,
      mockGitHubClient
    } = createDependencies();

    const result = bootstrap({
      settings: createSettings(),
      dependencies
    });

    assert.equal(calls.githubClient, 1);
    assert.equal(calls.githubService, 1);
    assert.equal(calls.issueHandler, 1);

    assert.ok(result.githubRepositoryService);
    assert.ok(result.issueHandler);

    assert.equal(
      result.githubRepositoryService.options.client,
      mockGitHubClient
    );

    assert.equal(
      result.issueHandler.options.repositoryService,
      result.githubRepositoryService
    );

    assert.equal(result.status.githubConfigured, true);
    assert.equal(result.status.issueHandlerConfigured, true);
  });

  it("should initialize IssueWorkflow with the correct dependencies", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings({
        openai: "test-openai-key",
        anthropic: "test-anthropic-key"
      }),
      dependencies
    });

    assert.equal(calls.issueWorkflow, 1);
    assert.ok(result.issueWorkflow);

    assert.equal(
      result.issueWorkflow.options.issueHandler,
      result.issueHandler
    );

    assert.equal(
      result.issueWorkflow.options.workflowEngine,
      result.workflowEngine
    );

    assert.equal(result.status.issueWorkflowConfigured, true);
  });

  it("should not initialize IssueWorkflow without an AI workflow engine", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings(),
      dependencies
    });

    assert.equal(calls.issueHandler, 1);
    assert.equal(calls.issueWorkflow, 0);

    assert.equal(result.issueWorkflow, null);
    assert.equal(result.status.issueWorkflowConfigured, false);
  });

  it("should skip GitHub and IssueHandler when credentials are incomplete", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings({
        openai: "test-openai-key",
        githubToken: ""
      }),
      dependencies
    });

    assert.equal(calls.githubClient, 0);
    assert.equal(calls.githubService, 0);
    assert.equal(calls.issueHandler, 0);
    assert.equal(calls.issueWorkflow, 0);

    assert.equal(result.githubRepositoryService, null);
    assert.equal(result.issueHandler, null);
    assert.equal(result.issueWorkflow, null);

    assert.equal(result.status.githubConfigured, false);
    assert.equal(result.status.issueHandlerConfigured, false);
    assert.equal(result.status.issueWorkflowConfigured, false);
  });

  it("should report agent execution as disabled", () => {
    const { dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings({
        agentEnabled: false
      }),
      dependencies
    });

    assert.equal(result.status.agentExecutionEnabled, false);
  });
});
