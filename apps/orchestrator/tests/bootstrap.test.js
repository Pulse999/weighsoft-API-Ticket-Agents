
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
      githubService: 0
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
        GitHubService: MockGitHubService
      }
    };
  }

  it("should initialize both providers and fallback manager", () => {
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

    assert.equal(result.status.aiProvidersConfigured, true);
    assert.ok(result.providerManager);
    assert.ok(result.agentExecutor);
    assert.ok(result.workflowEngine);
  });

  it("should initialize only OpenAI when its key is available", () => {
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
    assert.equal(calls.workflow, 1);

    assert.ok(result.providerManager);
    assert.equal(result.status.openaiConfigured, true);
    assert.equal(result.status.anthropicConfigured, false);
  });

  it("should initialize only Anthropic when its key is available", () => {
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
    assert.equal(calls.workflow, 1);

    assert.ok(result.providerManager);
    assert.equal(result.status.openaiConfigured, false);
    assert.equal(result.status.anthropicConfigured, true);
  });

  it("should not initialize AI providers when keys are missing", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings({
        openai: "",
        anthropic: ""
      }),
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

  it("should initialize GitHub when all credentials are configured", () => {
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

    assert.ok(result.githubRepositoryService);
    assert.equal(
      result.githubRepositoryService.options.client,
      mockGitHubClient
    );

    assert.equal(result.status.githubConfigured, true);
  });

  it("should skip GitHub when credentials are incomplete", () => {
    const { calls, dependencies } = createDependencies();

    const result = bootstrap({
      settings: createSettings({
        githubToken: "",
        githubOwner: "test-owner",
        githubRepo: "test-repo"
      }),
      dependencies
    });

    assert.equal(calls.githubClient, 0);
    assert.equal(calls.githubService, 0);
    assert.equal(result.githubRepositoryService, null);
    assert.equal(result.status.githubConfigured, false);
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
