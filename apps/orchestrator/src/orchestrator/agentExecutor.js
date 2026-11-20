
import { randomUUID } from "node:crypto";

import { assertAgentExecutionEnabled } from "../safeguards/agentGuard.js";
import { consumeAgentRun } from "../safeguards/budgetLimiter.js";
import { createAuditLogger } from "../logging/auditLogger.js";

export class AgentExecutor {
  constructor({
    providerManager,
    executionGuard = assertAgentExecutionEnabled,
    budgetConsumer = consumeAgentRun,
    auditLogger = createAuditLogger()
  }) {
    if (
      !providerManager ||
      typeof providerManager.generate !== "function"
    ) {
      throw new TypeError("A valid provider manager is required.");
    }

    if (typeof executionGuard !== "function") {
      throw new TypeError("A valid execution guard is required.");
    }

    if (typeof budgetConsumer !== "function") {
      throw new TypeError("A valid budget consumer is required.");
    }

    if (!auditLogger || typeof auditLogger.log !== "function") {
      throw new TypeError("A valid audit logger is required.");
    }

    this.providerManager = providerManager;
    this.executionGuard = executionGuard;
    this.budgetConsumer = budgetConsumer;
    this.auditLogger = auditLogger;
  }

  async execute(prompt, options = {}) {
    this.executionGuard();

    const budget = this.budgetConsumer();
    const executionId = randomUUID();
    const startTime = Date.now();

    const auditDetails = {
      executionId,
      task: options.task ?? "AI generation"
    };

    this.auditLogger.log({
      ...auditDetails,
      status: "started"
    });

    try {
      const result = await this.providerManager.generate(
        prompt,
        options
      );

      const durationMs = Date.now() - startTime;

      this.auditLogger.log({
        ...auditDetails,
        provider: result.provider,
        fallbackUsed: result.fallbackUsed ?? false,
        status: "completed",
        durationMs
      });

      return {
        ...result,
        execution: {
          executionId,
          executionCount: budget.executionCount,
          remainingRuns: budget.remainingRuns,
          durationMs
        }
      };
    } catch (error) {
      const durationMs = Date.now() - startTime;

      this.auditLogger.log({
        ...auditDetails,
        status: "failed",
        durationMs,
        error: error.message
      });

      throw error;
    }
  }
}
