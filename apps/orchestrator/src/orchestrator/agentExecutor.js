
import { assertAgentExecutionEnabled } from "../safeguards/agentGuard.js";
import { consumeAgentRun } from "../safeguards/budgetLimiter.js";

export class AgentExecutor {
  constructor({ providerManager }) {
    if (
      !providerManager ||
      typeof providerManager.generate !== "function"
    ) {
      throw new TypeError("A valid provider manager is required.");
    }

    this.providerManager = providerManager;
  }

  async execute(prompt, options = {}) {
    // 1. Check whether agent execution is enabled.
    assertAgentExecutionEnabled();

    // 2. Check and consume the execution budget.
    const budget = consumeAgentRun();

    // 3. Execute through the provider manager.
    const result = await this.providerManager.generate(
      prompt,
      options
    );

    // 4. Return the response together with execution information.
    return {
      ...result,
      execution: {
        executionCount: budget.executionCount,
        remainingRuns: budget.remainingRuns
      }
    };
  }
}
