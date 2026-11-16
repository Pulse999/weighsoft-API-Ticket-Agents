
export class TimeoutError extends Error {
  constructor(message = "Operation timed out.") {
    super(message);
    this.name = "TimeoutError";
  }
}

export async function withTimeout(operation, timeoutMs) {
  if (typeof operation !== "function") {
    throw new TypeError("Operation must be a function.");
  }

  if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError("Timeout must be a positive integer.");
  }

  const controller = new AbortController();
  let timeoutId;

  try {
    return await Promise.race([
      Promise.resolve().then(() => operation(controller.signal)),
      new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          controller.abort();
          reject(new TimeoutError());
        }, timeoutMs);
      })
    ]);
  } finally {
    clearTimeout(timeoutId);
  }
}
