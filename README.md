
cat > README.md <<'EOF'
# Weighsoft Agentic SDLC — Weigh Ticket API

[![Security](https://img.shields.io/badge/security-Gitleaks%20configured-success)]
[![Tests](https://img.shields.io/badge/tests-138%20passing-success)]
[![Deployment](https://img.shields.io/badge/deployment-Railway-blue)]
[![Project](https://img.shields.io/badge/status-implemented-brightgreen)]

An AI-assisted software development lifecycle (SDLC) system that coordinates software engineering tasks using OpenAI and Anthropic providers, GitHub integration, automated testing, execution safeguards, audit logging and human approval controls.

> **Project status:** Core API and orchestrator implementation is complete and merged into `main`. Both automated test suites pass. The orchestrator is deployed to Railway and its production health endpoint has been verified. Autonomous execution remains disabled while final security validation and handover activities are completed.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Objectives](#objectives)
- [System Architecture](#system-architecture)
- [Demonstration Application](#demonstration-application)
- [API Specification](#api-specification)
- [Agentic SDLC Workflow](#agentic-sdlc-workflow)
- [AI Provider Integration](#ai-provider-integration)
- [GitHub Integration](#github-integration)
- [Security and Safeguards](#security-and-safeguards)
- [Budget and Reliability Controls](#budget-and-reliability-controls)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Environment Configuration](#environment-configuration)
- [Development and Testing](#development-and-testing)
- [Deployment](#deployment)
- [Project Status and Limitations](#project-status-and-limitations)
- [Contributing and Change Management](#contributing-and-change-management)
- [Documentation](#documentation)

---

## Project Overview

The Weighsoft Agentic SDLC project demonstrates how AI agents can participate in a controlled software development lifecycle.

A central orchestrator coordinates AI providers, processes GitHub Issues and manages a seven-phase development workflow. Execution controls, retry policies, budget limits, audit logging and approval gates are used to keep automation within defined boundaries.

The demonstration application is a Weigh Ticket REST API that records vehicle weights and calculates net weight.

The objective is not unrestricted autonomous development. The project demonstrates AI-assisted engineering under human supervision, with security, reliability and accountability as core requirements.

## Objectives

- Coordinate AI-assisted software development through a central orchestrator.
- Integrate OpenAI and Anthropic providers.
- Support provider fallback and retry handling.
- Process labelled GitHub Issues as maintenance requests.
- Coordinate a seven-phase SDLC workflow.
- Apply execution controls and configurable usage limits.
- Record structured audit information.
- Validate application behaviour through automated tests.
- Deploy application services through Railway.
- Require appropriate human approval before deployment activities.

## System Architecture

The system contains two main application services and supporting integrations.

| Component | Responsibility |
|---|---|
| Weigh Ticket API | Provides REST endpoints for weigh ticket operations |
| PostgreSQL | Persists weigh ticket records |
| SDLC Orchestrator | Coordinates AI-assisted workflow execution |
| OpenAI Provider | Provides AI generation and review capabilities |
| Anthropic Provider | Provides alternative provider and fallback capabilities |
| Provider Manager | Coordinates providers, retries and fallback |
| GitHub Integration | Retrieves repository information and labelled Issues |
| Issue Workflow | Validates and prepares Issues for workflow processing |
| Workflow Engine | Coordinates the seven SDLC phases |
| Agent Guard | Controls whether agent execution is enabled |
| Budget Limiter | Enforces configured execution and retry limits |
| Audit Logger | Records structured execution events |
| Railway | Hosts the deployed application services |

The API and orchestrator are separate Node.js services.

## Demonstration Application

The demonstration application is a REST API for recording vehicle weigh tickets.

A ticket contains:
- Gross weight in kilograms.
- Tare weight in kilograms.
- Calculated net weight in kilograms.

The calculation is:

`net_weight_kg = gross_weight_kg - tare_weight_kg`

The API validates weight values and rejects invalid measurements, including negative weights and gross weights lower than tare weights.

## API Specification

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check API health |
| POST | `/tickets` | Create a weigh ticket |
| GET | `/tickets` | Retrieve tickets |
| GET | `/tickets/:id` | Retrieve a ticket by ID |

### Example request

`POST /tickets`

```json
{
  "gross_weight_kg": 18500,
  "tare_weight_kg": 7500
}
```

### Illustrative response

```json
{
  "id": 1,
  "gross_weight_kg": 18500,
  "tare_weight_kg": 7500,
  "net_weight_kg": 11000
}
```

The returned ID and response structure are illustrative; actual values depend on the database response.

## Agentic SDLC Workflow

The orchestrator defines seven development phases:

1. **Requirements:** Interpret the request and establish requirements.
2. **Design:** Develop the proposed solution design.
3. **Build:** Generate implementation changes.
4. **Test:** Validate the implementation.
5. **Review:** Review generated work and process feedback.
6. **Deploy:** Await the required approval before deployment.
7. **Maintain:** Handle subsequent maintenance requests.

The workflow supports review feedback and controlled review cycles. It can stop when approval is required or when configured review limits are reached.

A complete autonomous Issue-to-pull-request-to-deployment execution has not been demonstrated as part of the current project evidence.

## AI Provider Integration

The orchestrator supports:

- OpenAI provider integration.
- Anthropic provider integration.
- A provider manager for primary and fallback handling.
- Retry handling for eligible temporary failures.
- Error classification for provider requests.
- Operation timeouts.
- Separation of trusted instructions from untrusted prompt content.

Provider availability depends on valid credentials and service configuration.

## GitHub Integration

GitHub integration uses Octokit to interact with the configured repository.

The implementation supports:
- Authenticated GitHub client configuration.
- Repository information retrieval.
- Open Issue retrieval.
- Issue filtering using labels.
- Retrieval and validation of individual Issues.
- Preparation of Issues for orchestrator processing.

The Issue workflow uses the `agent` label for identifying eligible work.

Issue descriptions are treated as untrusted input. The default Issue processing mode is dry-run, which prepares the requirements without starting the SDLC workflow.

## Security and Safeguards

Security controls include:

### Secret management

- Credentials are supplied through environment variables.
- Local `.env` files must not be committed.
- `.env.example` contains placeholders only.
- Gitleaks scans staged changes before commits.
- Repository-level secret scanning is configured through GitHub Actions.

### Agent execution controls

- `AGENT_ENABLED` controls agent execution.
- Execution is disabled by default in the production deployment.
- Issue processing defaults to dry-run mode.
- Invalid dry-run values are rejected.
- Issue descriptions are treated as untrusted input.
- Workflow approval states are used to control progression to deployment.

### Human approval

The workflow supports an approval state before deployment. Human oversight remains essential for reviewing generated changes and authorising sensitive operations.

### Security testing

See [Security Testing Report](docs/SECURITY-TEST-REPORT.md) for the reviewed implementation, automated test scenarios, results and limitations.

## Budget and Reliability Controls

The orchestrator includes configurable controls for:

- Maximum agent executions.
- Maximum retries.
- Provider request timeouts.
- Retry eligibility and error classification.
- Provider fallback.
- Structured audit logging.

Actual limits are determined by the environment configuration. Provider fallback does not represent unlimited usage; usage and cost monitoring remain important operational responsibilities.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Application and orchestrator runtime |
| Express.js | REST API and HTTP server |
| PostgreSQL | Persistent application data |
| `pg` | PostgreSQL connectivity |
| OpenAI SDK | OpenAI integration |
| Anthropic SDK | Anthropic integration |
| Octokit | GitHub API integration |
| Node.js test runner | Automated testing |
| Supertest | HTTP API testing |
| Git and GitHub | Version control and collaboration |
| GitHub Actions | Automated repository checks |
| Gitleaks | Secret detection |
| Railway | Application hosting |

## Repository Structure

```text
weighsoft-API-Ticket-Agents/
│
├── .github/
│   └── workflows/
│
├── apps/
│   └── orchestrator/
│       ├── src/
│       │   ├── config/
│       │   ├── integrations/
│       │   ├── logging/
│       │   ├── orchestrator/
│       │   ├── providers/
│       │   ├── safeguards/
│       │   └── utils/
│       ├── tests/
│       ├── .env.example
│       └── package.json
│
├── docs/
│   └── SECURITY-TEST-REPORT.md
│
├── src/
│   └── API application files
│
├── tests/
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

The structure above highlights the main project areas. Refer to the repository for the complete current file listing.

## Environment Configuration

Sensitive values must be supplied through environment variables.

The orchestrator uses the following configuration names:

| Variable | Purpose |
|---|---|
| `PORT` | HTTP server port |
| `NODE_ENV` | Runtime environment |
| `AGENT_ENABLED` | Enables or disables agent execution |
| `GITHUB_TOKEN` | GitHub authentication |
| `GITHUB_OWNER` | GitHub repository owner |
| `GITHUB_REPO` | GitHub repository name |
| `OPENAI_API_KEY` | OpenAI authentication |
| `ANTHROPIC_API_KEY` | Anthropic authentication |
| `MAX_AGENT_RUNS` | Optional execution limit |
| `MAX_AGENT_RETRIES` | Optional retry limit |
| `AGENT_TIMEOUT_MS` | Optional execution timeout |
| `LOG_LEVEL` | Logging configuration |

Use the appropriate `.env.example` file as a reference for each service.

Never share real API keys, database credentials, tokens or production environment files.

## Development and Testing

Install dependencies from the project root:

```bash
npm install
```

Install orchestrator dependencies:

```bash
cd apps/orchestrator
npm install
```

Run the orchestrator tests:

```bash
cd apps/orchestrator
npm test
```

Run the API tests from the repository root:

```bash
npm test
```

The API tests require access to the configured PostgreSQL database.

### Recorded test results

The test results verified on 30 November 2026 were:

| Test suite | Passed | Failed |
|---|---:|---:|
| Orchestrator | 127 | 0 |
| Weigh Ticket API | 11 | 0 |
| **Total** | **138** | **0** |

These results represent the recorded test run and should be refreshed when application code changes.

## Deployment

The project uses Railway for hosting.

The API and orchestrator are configured as separate services.

The deployed orchestrator health endpoint is:

`https://serene-strength-production-5167d78b.up.railway.app/health`

The production health check returned:

- HTTP `200 OK`
- Service status `healthy`
- Environment `production`
- Agent execution enabled `false`

Production credentials are configured through Railway environment variables and must not be committed to the repository.

Keep autonomous execution disabled until the remaining security and operational checks have been completed.

## Project Status and Limitations

| Workstream | Recorded status |
|---|---|
| GitHub repository and branch workflow | Implemented |
| Gitleaks scanning | Configured and tested |
| Weigh Ticket API | Implemented and tested |
| PostgreSQL integration | Implemented and tested |
| OpenAI integration | Implemented and tested |
| Anthropic integration | Implemented and tested |
| Provider fallback and retry handling | Implemented and tested |
| GitHub Issue integration | Implemented and tested |
| Seven-phase workflow engine | Implemented and tested |
| Execution safeguards and audit logging | Implemented and tested |
| Railway orchestrator deployment | Health check verified |
| Automated test suites | 138 tests passed |
| Controlled security demonstration | Automated tests documented; further integration evidence outstanding |
| Full autonomous Issue-to-deployment demonstration | Not demonstrated |
| Final WIL handover | In progress |

The current implementation and test results should not be interpreted as proof that every possible prompt injection is prevented or that autonomous production deployment has been validated.

## Contributing and Change Management

Project changes should follow a controlled Git workflow:

1. Create a feature branch.
2. Make focused changes.
3. Run relevant tests.
4. Run security checks.
5. Open a pull request.
6. Obtain the required review and approval.
7. Merge only after required checks pass.

Direct, unreviewed changes to `main` are discouraged.

## Documentation

Additional project documentation is maintained in the `docs/` directory.

- [Security Testing Report](docs/SECURITY-TEST-REPORT.md)

Further technical and handover documentation will be added as part of the final project submission.

---

**Project principle:** Controlled automation, security, transparency, cost management and human accountability.
EOF
