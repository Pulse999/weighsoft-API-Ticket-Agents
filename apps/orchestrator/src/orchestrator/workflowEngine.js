
const SDLC_PHASES = [
  "requirements",
  "design",
  "build",
  "test",
  "review",
  "deploy",
  "maintain"
];

export class WorkflowEngine {
  constructor({
    agentExecutor,
    approvalGate = async () => false,
    maxReviewCycles = 2
  }) {
    if (
      !agentExecutor ||
      typeof agentExecutor.execute !== "function"
    ) {
      throw new TypeError("A valid agent executor is required.");
    }

    if (typeof approvalGate !== "function") {
      throw new TypeError("Approval gate must be a function.");
    }

    if (
      !Number.isInteger(maxReviewCycles) ||
      maxReviewCycles < 0
    ) {
      throw new TypeError(
        "Maximum review cycles must be a non-negative integer."
      );
    }

    this.agentExecutor = agentExecutor;
    this.approvalGate = approvalGate;
    this.maxReviewCycles = maxReviewCycles;
  }

  getPhases() {
    return [...SDLC_PHASES];
  }

  async run(requirements) {
    if (
      typeof requirements !== "string" ||
      !requirements.trim()
    ) {
      throw new TypeError(
        "Project requirements must be a non-empty string."
      );
    }

    const history = [];
    let previousOutput = requirements;
    let reviewCycles = 0;

    const executePhase = async (phase, input) => {
      const reviewInstructions =
        phase === "review"
          ? `
You are conducting an independent software engineering review.

Evaluate the previous output against the original requirements.

Check:
- Functional correctness
- Security vulnerabilities
- Missing requirements
- Input validation
- Error handling
- Test coverage
- Maintainability

You MUST return valid JSON only.
Do not include Markdown code fences or additional text.

Use exactly this structure when approving:

{
  "decision": "approved",
  "feedback": "Explain why the implementation meets the requirements."
}

If changes are needed, use:

{
  "decision": "changes_requested",
  "feedback": "Explain exactly what needs to be improved."
}

Only approve work that satisfies the requirements.
          `.trim()
          : `
Your task:
Complete the ${phase} phase.

Provide a clear, structured response.
Do not execute external actions, modify repositories,
deploy applications, or expose secrets.
          `.trim();

      const prompt = `
You are an AI software engineering agent
working on the Weighsoft Agentic SDLC project.

Current SDLC phase: ${phase}

Project requirements:
${requirements}

Previous phase output:
${input}

${reviewInstructions}
      `.trim();

      const result = await this.agentExecutor.execute(
        prompt,
        { task: phase }
      );

      if (
        !result ||
        typeof result.content !== "string" ||
        !result.content.trim()
      ) {
        throw new Error(
          `The ${phase} phase returned an invalid result.`
        );
      }

      const record = {
        phase,
        status: "completed",
        output: result.content,
        execution: result.execution ?? null
      };

      history.push(record);
      return result.content;
    };

    try {
      for (const phase of SDLC_PHASES) {
        if (phase === "review") {
          while (true) {
            const reviewOutput = await executePhase(
              "review",
              previousOutput
            );

            let decision;

            try {
              const json = reviewOutput
                .replace(/^```json\s*/i, "")
                .replace(/\s*```$/, "")
                .trim();

              decision = JSON.parse(json);
            } catch {
              throw new Error(
                "Review output must be valid JSON containing a decision."
              );
            }

            if (
              !["approved", "changes_requested"].includes(
                decision.decision
              )
            ) {
              throw new Error(
                "Review decision must be approved or changes_requested."
              );
            }

            if (decision.decision === "approved") {
              previousOutput = reviewOutput;
              break;
            }

            if (reviewCycles >= this.maxReviewCycles) {
              return {
                status: "review_limit_reached",
                currentPhase: "review",
                reviewCycles,
                history
              };
            }

            reviewCycles += 1;

            const feedback =
              typeof decision.feedback === "string"
                ? decision.feedback
                : "The reviewer requested improvements.";

            const buildOutput = await executePhase(
              "build",
              `${previousOutput}\n\nReview feedback:\n${feedback}`
            );

            const testOutput = await executePhase(
              "test",
              buildOutput
            );

            previousOutput = testOutput;
          }

          continue;
        }

        if (phase === "deploy") {
          const approved = await this.approvalGate({
            phase,
            requirements,
            history
          });

          if (approved !== true) {
            return {
              status: "awaiting_approval",
              currentPhase: "deploy",
              reviewCycles,
              history
            };
          }
        }

        previousOutput = await executePhase(
          phase,
          previousOutput
        );
      }

      return {
        status: "completed",
        currentPhase: null,
        reviewCycles,
        history
      };
    } catch (error) {
      return {
        status: "failed",
        currentPhase: history.length
          ? history[history.length - 1].phase
          : "requirements",
        error: error.message,
        reviewCycles,
        history
      };
    }
  }
}
