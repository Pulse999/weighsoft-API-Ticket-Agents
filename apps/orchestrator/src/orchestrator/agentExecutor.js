
import { assertAgentExecutionEnabled } from "../safeguards/agentGuard.js";
import { consumeAgentRun } from "../safeguards/budgetLimiter.js";

export class AgentExecutor {
  constructor({
    providerManager,
    executionGuard = assertAgentExecutionEnabled,
    budgetConsumer = consumeAgentRun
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

    this.providerManager = providerManager;
    this.executionGuard = executionGuard;
    this.budgetConsumer = budgetConsumer;
  }

  async execute(prompt, options = {}) {
    // 1. Check whether agent execution is enabled.
    this.executionGuard();

    // 2. Check and consume the execution budget.
    const budget = this.budgetConsumer();

    // 3. Execute through the provider manager.
    const result = await this.providerManager.generate(
      prompt,
      options
    );

    // 4. Return the response with execution information.
    return {
      ...result,
      execution: {
        executionCount: budget.executionCount,
        remainingRuns: budget.remainingRuns
      }
    };
  }
}
