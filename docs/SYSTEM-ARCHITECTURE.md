# Weighsoft Agentic SDLC — System Architecture

## 1. Overview

The Weighsoft Agentic SDLC project consists of two Node.js applications:

1. **Weigh Ticket API** — a REST API that manages weigh-ticket records using Express and PostgreSQL.
2. **AI Orchestrator** — a separate service that integrates AI providers and GitHub Issues and contains an AI-assisted Software Development Life Cycle (SDLC) workflow.

The applications are independently started and deployed services.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Runtime | Node.js |
| API framework | Express 5 |
| Database | PostgreSQL |
| Database client | node-postgres (`pg`) |
| AI provider integrations | OpenAI SDK, Anthropic SDK |
| GitHub integration | Octokit REST |
| API testing | Node.js test runner, Supertest |
| Orchestrator testing | Node.js test runner |
| Secret scanning | Gitleaks |
| Deployment | Railway |

## 3. High-Level Architecture

```mermaid
flowchart TB
    Client[API Client]
    API[Weigh Ticket API<br/>Express]
    Routes[Ticket Routes]
    Controller[Ticket Controller]
    Service[Ticket Service]
    DB[(PostgreSQL)]

    GitHub[GitHub Issues]
    Orchestrator[AI Orchestrator]
    IssueHandler[Issue Handler]
    Workflow[Issue Workflow]
    Engine[SDLC Workflow Engine]
    Executor[Agent Executor]
    Manager[Provider Manager]
    OpenAI[OpenAI Provider]
    Anthropic[Anthropic Provider]
    Audit[Audit Logger]
    Safeguards[Execution Guard<br/>Budget Limiter]

    Client --> API
    API --> Routes
    Routes --> Controller
    Controller --> Service
    Service --> DB

    GitHub --> IssueHandler
    IssueHandler --> Workflow
    Workflow --> Engine
    Engine --> Executor
    Executor --> Manager
    Manager --> OpenAI
    Manager --> Anthropic
    Executor --> Audit
    Executor --> Safeguards