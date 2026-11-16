
const VALID_STATUSES = [
  "started",
  "completed",
  "failed"
];

export function createAuditLogger({
  output = console.log
} = {}) {
  if (typeof output !== "function") {
    throw new TypeError("Audit logger output must be a function.");
  }

  return {
    log(event) {
      if (!event || typeof event !== "object") {
        throw new TypeError("A valid audit event is required.");
      }

      if (!VALID_STATUSES.includes(event.status)) {
        throw new Error("Invalid audit event status.");
      }

      const record = {
        timestamp: new Date().toISOString(),
        executionId: event.executionId,
        task: event.task,
        provider: event.provider ?? null,
        fallbackUsed: event.fallbackUsed ?? false,
        status: event.status,
        durationMs: event.durationMs ?? null,
        error: event.error ?? null
      };

      output(JSON.stringify(record));

      return record;
    }
  };
}
