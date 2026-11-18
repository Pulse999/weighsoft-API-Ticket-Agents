
import { config } from "./config/env.js";

// AI providers
import { OpenAIProvider } from "./providers/openaiProvider.js";
import { AnthropicProvider } from "./providers/anthropicProvider.js";
import { ProviderManager } from "./providers/providerManager.js";

// Orchestration
import { AgentExecutor } from "./orchestrator/agentExecutor.js";
import { WorkflowEngine } from "./orchestrator/workflowEngine.js";

// GitHub integration
import { createGitHubClient } from "./integrations/githubClient.js";
import { GitHubRepositoryService } from "./integrations/githubRepositoryService.js";

export function bootstrap({
  settings = config,
  dependencies = {}
} = {}) {
  const {
    OpenAI = OpenAIProvider,
    Anthropic = AnthropicProvider,
    Manager = ProviderManager,
    Executor = AgentExecutor,
    Workflow = WorkflowEngine,
    createGitHubClient: createClient = createGitHubClient,
    GitHubService = GitHubRepositoryService
  } = dependencies;

  let providerManager = null;
  let agentExecutor = null;
  let workflowEngine = null;
  let githubRepositoryService = null;

  // Initialize available AI providers.
  const openaiConfigured = Boolean(
    settings.providers.openaiApiKey
  );

  const anthropicConfigured = Boolean(
    settings.providers.anthropicApiKey
  );

  const aiProvidersConfigured =
    openaiConfigured || anthropicConfigured;

  const openai = openaiConfigured ? new OpenAI() : null;
  const anthropic = anthropicConfigured ? new Anthropic() : null;

  if (openai && anthropic) {
    providerManager = new Manager({
      primary: openai,
      fallback: anthropic
    });
  } else if (openai || anthropic) {
    providerManager = openai ?? anthropic;
  }

  if (providerManager) {
    agentExecutor = new Executor({
      providerManager
    });

    workflowEngine = new Workflow({
      agentExecutor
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
      client: githubClient
    });
  }

  return {
    providerManager,
    agentExecutor,
    workflowEngine,
    githubRepositoryService,
    status: {
      aiProvidersConfigured,
      openaiConfigured,
      anthropicConfigured,
      githubConfigured,
      agentExecutionEnabled: settings.agentEnabled
    }
  };
}
