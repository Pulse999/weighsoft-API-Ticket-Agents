
export async function retryOperation(
  operation,
  {
    maxRetries = 2,
    delayMs = 100,
    shouldRetry = () => true
  } = {}
) {
  if (typeof operation !== "function") {
    throw new TypeError("Operation must be a function.");
  }

  if (!Number.isInteger(maxRetries) || maxRetries < 0) {
    throw new TypeError("maxRetries must be a non-negative integer.");
  }

  if (!Number.isFinite(delayMs) || delayMs < 0) {
    throw new TypeError("delayMs must be a non-negative number.");
  }

  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;

      if (
        attempt === maxRetries ||
        !shouldRetry(error)
      ) {
        throw error;
      }

      await new Promise((resolve) =>
        setTimeout(resolve, delayMs * 2 ** attempt)
      );
    }
  }

  throw lastError;
}
