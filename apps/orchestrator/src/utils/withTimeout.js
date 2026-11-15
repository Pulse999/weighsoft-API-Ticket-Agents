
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

          reject(new Error("Operation timed out."));
        }, timeoutMs);
      })
    ]);
  } finally {
    clearTimeout(timeoutId);
  }
}
