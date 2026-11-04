# Weighsoft Agentic SDLC — Weigh Ticket API

[![Secret Scanning](https://img.shields.io/badge/security-Gitleaks%20configured-success)](#security-and-safeguards)
[![Repository](https://img.shields.io/badge/repository-private-blue)](#project-overview)
[![Project Status](https://img.shields.io/badge/status-design%20and%20development%20in%20progress-orange)](#project-status)

An AI-assisted software development lifecycle (SDLC) system designed to coordinate software engineering tasks using OpenAI and Anthropic agents, with human approval, automated testing, security controls and cost limits.

> **Project status:** This repository is currently in the design and setup stage. The repository, fine-grained GitHub token configuration and Gitleaks secret-scanning controls have been prepared. API development, agent orchestration and Railway deployment are planned implementation activities and must not be considered complete yet.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Objectives](#objectives)
- [Proposed Architecture](#proposed-architecture)
- [Demonstration Application](#demonstration-application)
- [API Specification](#api-specification)
- [Agentic SDLC Workflow](#agentic-sdlc-workflow)
- [Security and Safeguards](#security-and-safeguards)
- [Budget and Usage Limits](#budget-and-usage-limits)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Environment Configuration](#environment-configuration)
- [Development and Testing](#development-and-testing)
- [Deployment](#deployment)
- [Project Status](#project-status)
- [Contributing and Change Management](#contributing-and-change-management)
- [Disclaimer](#disclaimer)

---

## Project Overview

The Weighsoft Agentic SDLC project explores how AI agents can participate in a controlled software development lifecycle.

The system is designed around an orchestrator that coordinates two AI providers:

- **OpenAI:** Proposed primary agent for requirements interpretation, design and code generation.
- **Anthropic:** Proposed independent reviewer and alternative provider for fallback operations.

The agents will work through defined development phases, while the orchestrator enforces permissions, spending limits, retry policies and execution rules.

The demonstration application is a Weigh Ticket REST API that calculates the net weight of a vehicle load using gross and tare measurements.

The objective is not unrestricted autonomous development. It is to demonstrate how AI-assisted engineering can operate within a controlled, auditable and human-supervised environment.

## Objectives

- Coordinate AI-assisted software development through a central orchestrator.
- Integrate OpenAI and Anthropic API services.
- Generate and review application changes through GitHub.
- Validate generated code using automated tests and linting.
- Require human approval before pull requests are merged.
- Deploy the approved application through Railway.
- Process GitHub Issues as controlled maintenance requests.
- Monitor API usage, estimated costs and agent decisions.
- Prevent secret leakage, excessive spending and unauthorised actions.

## Proposed Architecture

The system is designed around the following components:

| Component | Responsibility |
|---|---|
| SDLC Orchestrator | Coordinates phases, providers, retries, budgets and execution |
| OpenAI Agent | Assists with requirements, design and code generation |
| Anthropic Agent | Reviews generated work and provides provider fallback |
| Weigh Ticket API | Demonstrates the application being developed |
| GitHub Integration | Creates branches, commits, issues and pull requests |
| Test and Validation Layer | Runs automated tests and code-quality checks |
| Railway | Hosts the approved application |
| Run Logger | Records provider usage, decisions, tokens and estimated costs |
| Safeguard Controller | Enforces permissions, allowlisted actions and the kill switch |

The architecture and integrations are proposed design components until implemented and tested.

## Demonstration Application

The demonstration application is a REST API for recording vehicle weigh tickets.

A ticket contains a gross weight and a tare weight. The system calculates net weight using:

`net_weight_kg = gross_weight_kg - tare_weight_kg`

The API must reject invalid measurements, including negative values and tare weights greater than gross weights.

### API Specification

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check application health |
| POST | `/tickets` | Create a weigh ticket |
| GET | `/tickets` | Retrieve all tickets |
| GET | `/tickets/{id}` | Retrieve a ticket by its ID |

**Example request — POST `/tickets`**

```json
{
  "gross_weight_kg": 18500,
  "tare_weight_kg": 7500
}
```

**Illustrative successful response**

```json
{
  "id": 1,
  "gross_weight_kg": 18500,
  "tare_weight_kg": 7500,
  "net_weight_kg": 11000
}
```

The response is an example of the intended API contract, not evidence of a currently running endpoint.

## Agentic SDLC Workflow

The proposed lifecycle consists of seven phases:

1. **Requirements:** Interpret the request and define acceptance criteria.
2. **Design:** Propose the API, data model and implementation structure.
3. **Build:** Generate application code on a feature branch.
4. **Test:** Run automated tests and linting.
5. **Review:** Use the second AI provider for independent review and open a pull request.
6. **Deploy:** Deploy only after the required human approval and merge.
7. **Maintain:** Process approved GitHub Issues through the same controlled workflow.

Automated testing and human approval are mandatory gates. Failed tests and rejected pull requests return to the appropriate development phase. A maximum of three retries is proposed for each phase.

## Security and Safeguards

Security is a core requirement of this project.

### Secret Management

- API keys and GitHub tokens must be stored in environment variables.
- `.env` files must never be committed.
- `.env.example` may contain variable names and placeholder values only.
- Gitleaks is used for secret detection.
- Local pre-commit scanning is configured to detect staged secrets.
- A GitHub Actions workflow provides repository-level scanning.

### GitHub Access Control

The project uses a fine-grained GitHub Personal Access Token restricted to the project repository.

Configured permissions:

- Contents: Read and write
- Issues: Read and write
- Pull requests: Read and write
- Metadata: Read-only

The token has a 30-day expiry. Its actual value must never be included in source code, documentation, screenshots or logs.

Branch protection enforcement for this private repository remains subject to an approved GitHub organisation or account arrangement.

### Agent Execution Controls

- Agents must not push directly to `main`.
- Agents must not merge their own pull requests.
- Human approval is required for every pull request.
- Destructive operations must be prohibited.
- Agent actions must be restricted to an explicit allowlist.
- GitHub Issue content must be treated as untrusted input to reduce prompt-injection risk.
- Generated code must pass tests and linting before a pull request can be created.

### Emergency Kill Switch

The orchestrator will use:

`AGENT_ENABLED=false`

When disabled, the system must stop starting new agent work and prevent further agent execution at the next safe control point.

## Budget and Usage Limits

The following are **proposed initial limits**, pending approval and configuration by Weighsoft.

| Limit | Proposed value |
|---|---:|
| OpenAI monthly budget | $10 USD |
| Anthropic monthly budget | $10 USD |
| Combined monthly budget | $20 USD |
| Maximum tokens per run | 20,000 |
| Maximum provider API calls per run | 20 |
| Maximum retries per phase | 3 |
| Provider request timeout | 60 seconds |

The orchestrator must enforce per-run token and API-call limits. Provider-level monthly spending controls must also be configured. A notification threshold must not be treated as a hard spending cap.

Fallback between providers must not reset the run's usage limits.

## Technology Stack

| Technology | Intended use |
|---|---|
| Node.js | Proposed API and orchestration runtime |
| Express.js | Proposed REST API framework |
| OpenAI API | AI agent integration |
| Anthropic API | AI review and fallback |
| Git and GitHub | Version control and collaboration |
| GitHub Actions | Automated repository checks |
| Gitleaks | Secret detection |
| Railway | Proposed application hosting |
| Automated test framework | API and unit testing |

The final framework and test tooling will be confirmed during implementation.

## Repository Structure

The following is the proposed repository layout. Directories will be added as implementation progresses.

```text
weighsoft-API-Ticket-Agents/
│
├── .github/
│   └── workflows/
│       └── gitleaks.yml
│
├── docs/
│   ├── architecture/
│   ├── diagrams/
│   ├── api-specification/
│   ├── risk-register/
│   └── logbook/
│
├── src/
│   ├── api/
│   ├── agents/
│   ├── orchestrator/
│   ├── integrations/
│   ├── safeguards/
│   └── logging/
│
├── tests/
│
├── .env.example
├── .gitignore
├── README.md
└── package.json
```

## Environment Configuration

Sensitive values must be supplied through environment variables and must never be hardcoded.

The following names are proposed for the implementation:

```env
PORT=3000

OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GITHUB_TOKEN=

AGENT_ENABLED=false
```

Create a local `.env` file for actual values once the approved credentials have been supplied.

Do not put real credentials in `.env.example`.

## Development and Testing

The planned development process is:

1. Clone the private repository.
2. Install project dependencies once the application framework is established.
3. Configure local environment variables using approved credentials.
4. Implement the API and its validation rules.
5. Write unit and integration tests.
6. Run Gitleaks before committing.
7. Push changes to a feature branch.
8. Open a pull request for review.
9. Obtain human approval before merging.

All implementation changes must be supported by test evidence.

## Deployment

Railway is the proposed hosting platform.

Production credentials will be configured using Railway environment variables rather than committed configuration files.

The deployment must be verified using the `/health` endpoint. A successful deployment should include evidence of the live API URL and a successful health check.

Deployment is not yet complete.

## Project Status

| Workstream | Status |
|---|---|
| Private GitHub repository | Complete |
| Fine-grained GitHub PAT setup | Complete |
| `.env` exclusion in `.gitignore` | Verified |
| Gitleaks GitHub Actions scan | Configured |
| Gitleaks local pre-commit scan | Tested successfully |
| Requirements and API modelling | Submitted for review |
| SDLC safeguards architecture | Submitted for review |
| Full design document and logbook | In progress |
| Core API development | Pending |
| Agent orchestrator | Pending |
| OpenAI and Anthropic credentials | Awaiting Weighsoft |
| Provider budget approval | Awaiting Weighsoft |
| Enforced branch protection | Awaiting approved repository arrangement |
| Railway deployment | Pending |
| End-to-end demonstration | Pending |

## Contributing and Change Management

All project changes should follow a controlled Git workflow:

- Create a feature branch for each change.
- Keep commits focused and descriptive.
- Run tests and security checks before opening a pull request.
- Link pull requests to relevant GitHub Issues.
- Request human review and approval.
- Merge only after all required checks and approvals have passed.

Direct changes to the protected production branch are not part of the intended workflow.

## Disclaimer

This repository is an academic and practical demonstration of AI-assisted software engineering with safeguards. Proposed controls, budgets and architecture decisions must be verified during implementation and approved where required by Weighsoft.

**The project prioritises controlled automation, security, transparency, cost management and human accountability.**
