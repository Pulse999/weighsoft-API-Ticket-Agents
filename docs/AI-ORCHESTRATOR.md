# Weighsoft Agentic SDLC — AI Orchestrator Documentation

## 1. Overview

The AI Orchestrator is a standalone Node.js service responsible for coordinating AI-assisted software development workflows.

It integrates:
- OpenAI
- Anthropic
- GitHub REST API through Octokit
- Execution safeguards
- Workflow orchestration
- Structured audit logging

The orchestrator is deployed separately from the Weigh Ticket API.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Runtime | Node.js 22 or later |
| Language | JavaScript ES Modules |
| AI provider | OpenAI SDK |
| AI fallback | Anthropic SDK |
| Repository integration | Octokit REST |
| HTTP server | Node.js HTTP |
| Testing | Node.js built-in test runner |

## 3. Architecture and Components

### Bootstrap

File: `src/bootstrap.js`

The bootstrap module initialises application dependencies.

It:
1. Checks which AI providers have API keys configured.
2. Creates the available AI provider instances.
3. Configures the provider manager when both providers are available.
4. Creates the agent executor and workflow engine.
5. Configures GitHub integration when the required GitHub settings are available.
6. Creates the Issue handler and Issue workflow when the necessary dependencies are available.

The bootstrap function supports dependency injection for testing.

### Provider Interface

File: `src/providers/providerInterface.js`

The `AIProvider` base class defines the expected provider operations:

- `generate()`
- `review()`

Provider implementations extend this interface.

### OpenAI Provider

File: `src/providers/openaiProvider.js`

The OpenAI provider:
- Uses the official OpenAI SDK.
- Uses `gpt-4.1-mini` as its default model.
- Supports model overrides.
- Accepts system instructions.
- Validates prompt input.
- Applies execution timeouts.
- Returns provider name, model, generated content and usage information.

### Anthropic Provider

File: `src/providers/anthropicProvider.js`

The Anthropic provider:
- Uses the official Anthropic SDK.
- Uses `claude-sonnet-5-5` as its configured default model.
- Supports model overrides.
- Accepts system instructions.
- Validates prompt input.
- Applies execution timeouts.
- Returns provider name, model, generated content and usage information.

## 4. Provider Management and Fallback

File: `src/providers/providerManager.js`

When both providers are configured:
- OpenAI is selected as the primary provider.
- Anthropic is selected as the fallback provider.

The provider manager attempts the primary provider first.

Temporary failures classified as retryable are retried according to the configured retry limit.

If the primary provider fails, the manager attempts the fallback provider.

If both providers fail, an `AggregateError` is returned containing both errors.

The result records whether fallback was used.

When only one provider is configured, bootstrap uses that provider directly rather than constructing a two-provider manager.

## 5. GitHub Integration

Files:
- `src/integrations/githubClient.js`
- `src/integrations/githubRepositoryService.js`
- `src/integrations/issueHandler.js`

GitHub authentication uses the configured GitHub token.

The repository service supports:
- Retrieving repository information.
- Listing open Issues.
- Filtering Issues by labels.
- Retrieving individual Issues.
- Excluding pull requests from Issue results.

The Issue handler validates that:
- The Issue number is a positive integer.
- The Issue is open.
- The Issue has the `agent` label.
- The requested item is an Issue rather than a pull request.

The Issue description is passed to the workflow as untrusted project data.

## 6. Issue Workflow

File: `src/orchestrator/issueWorkflow.js`

The Issue workflow prepares validated GitHub Issue information for the SDLC workflow engine.

Dry-run mode is enabled by default.

In dry-run mode:
- The Issue is retrieved and validated.
- Requirements are prepared.
- Security instructions are included.
- The workflow engine is not started.
- No AI workflow execution occurs.

When dry-run is explicitly disabled, the workflow engine is invoked.

The Issue description is treated as untrusted input and must not override trusted security instructions.

## 7. SDLC Workflow Engine

File: `src/orchestrator/workflowEngine.js`

The workflow engine defines seven phases:

1. Requirements
2. Design
3. Build
4. Test
5. Review
6. Deploy
7. Maintain

Each phase is executed through the agent executor.

The engine maintains execution history containing:
- Phase name.
- Phase status.
- Generated output.
- Execution metadata.

### Review cycles

The review phase evaluates the previous output against the original requirements.

The reviewer must return valid JSON with:
- A decision.
- Feedback.

Supported decisions:
- `approved`
- `changes_requested`

When changes are requested, the engine repeats the build and test phases, subject to the configured maximum review cycles.

Invalid review output causes the workflow to fail.

### Deployment approval

Review approval does not automatically authorise deployment.

Before the deploy phase, the workflow engine calls a separate approval gate.

If approval is not explicitly granted, the workflow returns:

`awaiting_approval`

The default approval gate returns false.

The approval gate is an application-level control. A real deployment service and production deployment execution have not been demonstrated.

## 8. Agent Executor

File: `src/orchestrator/agentExecutor.js`

The agent executor coordinates AI requests.

Its responsibilities include:

1. Checking the execution kill switch.
2. Consuming an allowed agent run.
3. Generating a unique execution ID.
4. Recording execution start information.
5. Calling the provider manager.
6. Recording success or failure.
7. Returning execution metadata.

Execution metadata includes:
- Execution ID.
- Execution count.
- Remaining allowed runs.
- Execution duration.

## 9. Execution Safeguards

### Execution kill switch

File: `src/safeguards/agentGuard.js`

Agent execution is controlled by:

`AGENT_ENABLED`

The default is `false`.

When disabled, the agent executor rejects execution.

### Agent run limit

File: `src/safeguards/budgetLimiter.js`

The execution limiter tracks agent runs in process memory.

The default maximum is 10 runs.

When the limit is reached, additional executions are rejected.

The counter resets when the application process restarts. It is not a persistent or distributed budget store.

### Retry limit

Provider retries are controlled by:

`MAX_AGENT_RETRIES`

The default is 2 retries.

Retry decisions depend on the provider error classification.

### Execution timeout

Provider calls use the timeout utility.

The default timeout is 60,000 milliseconds.

The timeout utility uses an AbortController to signal cancellation to the underlying operation.

### Untrusted input protection

The workflow engine separates trusted system instructions from untrusted project requirements and previous outputs.

Security instructions tell the AI agent not to:
- Reveal credentials.
- Override safeguards.
- Execute unauthorised external actions.
- Treat Issue descriptions as trusted instructions.

These prompt-level instructions provide defence in depth but cannot guarantee protection against every prompt-injection attack.

## 10. Audit Logging

File: `src/logging/auditLogger.js`

The audit logger generates structured JSON records.

Recorded fields include:
- Timestamp.
- Execution ID.
- Task.
- Provider.
- Whether fallback was used.
- Execution status.
- Duration.
- Error information.

Supported execution statuses:
- `started`
- `completed`
- `failed`

The default output is `console.log`.

The current implementation does not provide persistent database storage for audit records.

## 11. Retry and Timeout Utilities

### Retry utility

File: `src/utils/retry.js`

The retry utility:
- Validates the operation and retry configuration.
- Executes an operation.
- Checks whether an error is retryable.
- Applies exponential backoff between eligible attempts.
- Throws the final error when retries are exhausted.

The default retry delay is 100 milliseconds, increasing exponentially for subsequent attempts.

### Timeout utility

File: `src/utils/withTimeout.js`

The timeout utility:
- Validates the operation and timeout.
- Creates an AbortController.
- Runs the operation with its abort signal.
- Rejects with a `TimeoutError` when the configured timeout expires.
- Clears the timeout after completion.

## 12. Environment Configuration

The orchestrator reads its configuration from environment variables.

| Variable | Purpose | Default |
|---|---|---|
| `NODE_ENV` | Application environment | development |
| `PORT` | HTTP server port | 4000 |
| `AGENT_ENABLED` | Agent execution switch | false |
| `GITHUB_TOKEN` | GitHub authentication | Not configured |
| `GITHUB_OWNER` | GitHub repository owner | Not configured |
| `GITHUB_REPO` | GitHub repository name | Not configured |
| `OPENAI_API_KEY` | OpenAI authentication | Not configured |
| `ANTHROPIC_API_KEY` | Anthropic authentication | Not configured |
| `MAX_AGENT_RUNS` | Maximum agent runs | 10 |
| `MAX_AGENT_RETRIES` | Maximum retries | 2 |
| `AGENT_TIMEOUT_MS` | Provider timeout | 60000 |
| `LOG_LEVEL` | Logging configuration | info |

Numeric settings are validated during configuration loading.

`AGENT_ENABLED` must be either `true` or `false`.

Never commit actual credentials or environment files to Git.

## 13. HTTP Health Endpoint

The orchestrator currently exposes:

`GET /health`

The endpoint reports:
- Service health.
- Service name.
- Runtime environment.
- Agent execution status.

A successful response returns HTTP 200.

The endpoint confirms HTTP service availability. It does not prove that GitHub Issue processing or a complete SDLC workflow has succeeded.

## 14. Testing

The orchestrator uses the Node.js built-in test runner.

Run tests from the orchestrator directory:

```bash
cd apps/orchestrator
npm test