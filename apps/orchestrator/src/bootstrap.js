import { config } from "./config/env.js";

// AI providers
import { OpenAIProvider } from "./providers/openaiProvider.js";
import { AnthropicProvider } from "./providers/anthropicProvider.js";
import { ProviderManager } from "./providers/providerManager.js";

// Orchestration
import { AgentExecutor } from "./orchestrator/agentExecutor.js";
import { WorkflowEngine } from "./orchestrator/workflowEngine.js";
import { IssueWorkflow } from "./orchestrator/issueWorkflow.js";

// GitHub integration
import { createGitHubClient } from "./integrations/githubClient.js";
import { GitHubRepositoryService } from "./integrations/githubRepositoryService.js";
import { IssueHandler } from "./integrations/issueHandler.js";

export function bootstrap({ settings = config, dependencies = {} } = {}) {
  const {
    OpenAI = OpenAIProvider,
    Anthropic = AnthropicProvider,
    Manager = ProviderManager,
    Executor = AgentExecutor,
    Workflow = WorkflowEngine,
    createGitHubClient: createClient = createGitHubClient,
    GitHubService = GitHubRepositoryService,
    IssueHandlerClass = IssueHandler,
    IssueWorkflowClass = IssueWorkflow,
  } = dependencies;

  let providerManager = null;
  let agentExecutor = null;
  let workflowEngine = null;
  let reviewer = null;
  let githubRepositoryService = null;
  let issueHandler = null;
  let issueWorkflow = null;

  // Initialize available AI providers.
  const openaiConfigured = Boolean(settings.providers.openaiApiKey);

  const anthropicConfigured = Boolean(settings.providers.anthropicApiKey);

  const aiProvidersConfigured = openaiConfigured || anthropicConfigured;

  const openai = openaiConfigured ? new OpenAI() : null;
  const anthropic = anthropicConfigured ? new Anthropic() : null;

    if (openai && anthropic) {
    providerManager = new Manager({
      primary: openai,
      fallback: anthropic
    });

    // Use the opposite provider for independent reviews.
    reviewer = anthropic;
  } else if (openai || anthropic) {
    providerManager = openai ?? anthropic;
  }

    if (providerManager) {
    agentExecutor = new Executor({
      providerManager
    });
  }

  // Independent review requires both AI providers.
  if (agentExecutor && reviewer) {
    workflowEngine = new Workflow({
      agentExecutor,
      reviewer
    });
  }

  // Initialize GitHub integration when configuration is complete.
  const githubConfigured =
    Boolean(settings.github.token) &&
    Boolean(settings.github.owner) &&
    Boolean(settings.github.repo);

  if (githubConfigured) {
    const githubClient = createClient();

    githubRepositoryService = new GitHubService({
      client: githubClient,
    });

    issueHandler = new IssueHandlerClass({
      repositoryService: githubRepositoryService,
    });
  }

  // Connect validated GitHub Issues to the SDLC workflow.
  if (issueHandler && workflowEngine) {
    issueWorkflow = new IssueWorkflowClass({
      issueHandler,
      workflowEngine,
    });
  }

  return {
    providerManager,
    agentExecutor,
    workflowEngine,
    githubRepositoryService,
    issueHandler,
    issueWorkflow,
    status: {
      aiProvidersConfigured,
      openaiConfigured,
      anthropicConfigured,
      githubConfigured,
      issueHandlerConfigured: Boolean(issueHandler),
      issueWorkflowConfigured: Boolean(issueWorkflow),
      agentExecutionEnabled: settings.agentEnabled,
    },
  };
}
