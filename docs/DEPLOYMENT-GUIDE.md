
# Weighsoft Deployment Guide

## 1. Purpose

This document describes the deployment configuration for the Weighsoft API and AI Agentic Orchestrator.

The application is deployed as two separate Railway services:

1. Weighsoft Ticket API
2. Weighsoft AI Agentic Orchestrator

The API connects to PostgreSQL. The orchestrator integrates with GitHub and configured AI providers.

## 2. Deployment Architecture

```text
                    Users / API Clients
                            |
                            v
                  Weighsoft Ticket API
                       (Railway)
                            |
                            v
                       PostgreSQL
                       (Railway)

                  AI Agentic Orchestrator
                       (Railway)
                            |
             +--------------+--------------+
             |              |              |
             v              v              v
          GitHub          OpenAI        Anthropic
        Integration      Provider       Provider
```

The API and orchestrator are independently deployed services. The orchestrator exposes a health endpoint. Its health endpoint does not trigger agent execution.

## 3. Hosting Platform

Platform: Railway

Railway manages service deployment, environment variables, application startup, networking, and runtime logs.

### 3.1 API Service

Repository: `Pulse999/weighsoft-API-Ticket-Agents`

Configuration:

| Setting | Value |
|---|---|
| Root directory | Repository root |
| Runtime | Node.js |
| Start command | `npm start` |
| Application entry point | `src/server.js` |
| Port | Railway-provided `PORT` |
| Database | Railway PostgreSQL |

The root `package.json` defines the production start command:

```bash
npm start
```

This starts `node src/server.js`.

### 3.2 AI Agentic Orchestrator Service

Configuration:

| Setting | Value |
|---|---|
| Root directory | `/apps/orchestrator` |
| Runtime | Node.js 22 or later |
| Start command | `npm start` |
| Application entry point | `src/index.js` |
| Default local port | `4000` |
| Production port | Railway-provided `PORT` |

The orchestrator package defines:

```bash
npm start
```

This starts `node src/index.js`.

## 4. Environment Configuration

Environment variables must be configured in the relevant Railway service settings.

Never commit `.env` files or place API keys, database passwords, or GitHub tokens in source code.

### 4.1 API Environment Variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | HTTP server port supplied by Railway |
| `NODE_ENV` | Runtime environment, normally `production` |

The API requires `DATABASE_URL` to connect to PostgreSQL.

Use Railway's private database connection reference where available. Do not publish database credentials in documentation.

### 4.2 Orchestrator Environment Variables

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Runtime environment |
| `PORT` | HTTP server port |
| `GITHUB_OWNER` | GitHub repository owner |
| `GITHUB_REPO` | GitHub repository name |
| `GITHUB_TOKEN` | GitHub integration authentication |
| `AGENT_ENABLED` | Global agent execution switch |
| `OPENAI_API_KEY` | OpenAI provider authentication |
| `ANTHROPIC_API_KEY` | Anthropic provider authentication |
| `MAX_AGENT_RUNS` | Maximum permitted agent runs |
| `MAX_AGENT_RETRIES` | Maximum retry attempts |
| `AGENT_TIMEOUT_MS` | Agent operation timeout |
| `LOG_LEVEL` | Logging verbosity |

The example configuration is maintained in `apps/orchestrator/.env.example`.

### 4.3 Production Safety Configuration

Agent execution is disabled in the current production configuration:

```env
AGENT_ENABLED=false
```

This is intentional. The service can start and report its health without permitting agent execution.

Do not enable production agent execution without a separately reviewed approval process, security assessment, and operational testing.

## 5. Health Checks

### 5.1 API Health Endpoint

Endpoint:

```http
GET /health
```

Expected successful response:

```json
{
  "status": "healthy",
  "service": "Weighsoft Weigh Ticket API"
}
```

### 5.2 Orchestrator Health Endpoint

Endpoint:

```http
GET /health
```

The deployed orchestrator health endpoint is:

`https://serene-strength-production-5167d78b.up.railway.app/health`

The verified production response was:

```json
{
  "status": "healthy",
  "service": "weighsoft-agentic-orchestrator",
  "environment": "production",
  "agentExecutionEnabled": false
}
```

An HTTP 200 response confirms that the orchestrator's health endpoint is responding. It does not prove that an AI workflow has executed successfully.

## 6. Deployment Procedure

### 6.1 Deploying the API

1. Push the approved application changes to the GitHub repository.
2. Confirm the API Railway service is connected to the repository.
3. Confirm the service root directory is the repository root.
4. Configure the required production environment variables.
5. Confirm the start command is `npm start`.
6. Deploy the service.
7. Review deployment logs for startup errors.
8. Request `GET /health` and confirm an HTTP 200 response.

### 6.2 Deploying the Orchestrator

1. Confirm the orchestrator changes are committed and pushed.
2. Confirm the Railway service is connected to the repository.
3. Set the root directory to `/apps/orchestrator`.
4. Configure the required orchestrator environment variables.
5. Keep `AGENT_ENABLED=false` in production.
6. Confirm the start command is `npm start`.
7. Deploy the service.
8. Review deployment logs.
9. Request `GET /health` and confirm an HTTP 200 response.

## 7. Local Verification Before Deployment

Run the following commands from the repository root.

Install API dependencies:

```bash
npm install
```

Run API tests:

```bash
npm test
```

Install orchestrator dependencies:

```bash
cd apps/orchestrator
npm install
```

Run orchestrator tests:

```bash
npm test
```

Return to the repository root:

```bash
cd ../..
```

Both test suites should pass before deployment.

## 8. Logging and Monitoring

Railway provides application deployment logs and runtime logs.

The orchestrator also produces structured audit log events containing information such as:

- Timestamp
- Execution ID
- Task
- Provider
- Fallback usage
- Execution status
- Duration
- Error information, where applicable

The current audit logger writes to the application console. This documentation does not claim that audit events are stored in a persistent audit database.

Monitor service logs for:

- Application startup failures
- Database connection failures
- Missing environment variables
- AI provider errors
- GitHub integration errors
- Agent execution guard failures
- Timeout and retry events

## 9. Security and Operational Safeguards

The deployment uses the following safeguards:

- Environment-based secret configuration.
- `.env` files excluded from Git.
- Gitleaks pre-commit scanning.
- Agent execution kill switch.
- Dry-run behaviour by default.
- Configurable agent run limits.
- Configurable retry limits.
- Provider request timeouts.
- Workflow approval gate.
- Structured execution audit logging.

These safeguards reduce operational risk but do not guarantee protection against every security threat.

## 10. Rollback and Recovery

If a deployment introduces a production problem:

1. Open the affected Railway service.
2. Review the latest deployment and runtime logs.
3. Identify the last known working deployment.
4. Use Railway's deployment controls to restore the previous working version where available.
5. Confirm the service starts successfully.
6. Verify its health endpoint.
7. Check dependent services, including PostgreSQL connectivity for the API.

Do not expose credentials or secret environment values when sharing logs or screenshots.

## 11. Current Deployment Limitations

The following limitations must be considered during handover:

- Production agent execution is disabled.
- The orchestrator health endpoint does not expose an agent workflow execution route.
- A healthy service response does not establish end-to-end autonomous workflow completion.
- The audit logger currently writes to console output rather than a persistent audit database.
- The workflow approval gate must not be treated as a completed production deployment integration.
- No successful autonomous issue-to-pull-request-to-deployment process is claimed by this guide.

## 12. Deployment Verification Checklist

- [ ] API service deployed.
- [ ] Orchestrator service deployed.
- [ ] API environment variables configured.
- [ ] Orchestrator environment variables configured.
- [ ] PostgreSQL connection verified.
- [ ] API health endpoint returns HTTP 200.
- [ ] Orchestrator health endpoint returns HTTP 200.
- [ ] Production agent execution remains disabled.
- [ ] Deployment logs reviewed.
- [ ] No secrets committed to Git.

## 13. Conclusion

The Weighsoft API and AI Agentic Orchestrator are deployed as separate Railway services.

The API provides the weigh-ticket functionality backed by PostgreSQL. The orchestrator provides the foundation for AI-assisted SDLC workflows, provider management, GitHub integration, and execution safeguards.

The current production configuration prioritises controlled operation by keeping agent execution disabled until the required approval and operational controls have been reviewed.
