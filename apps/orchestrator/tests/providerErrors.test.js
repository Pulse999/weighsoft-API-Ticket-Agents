
export function isRetryableProviderError(error) {
  const status = Number(error?.status ?? error?.statusCode);

  // Authentication and invalid-request errors are not retryable.
  if ([400, 401, 403, 404, 422].includes(status)) {
    return false;
  }

  // Rate limits and temporary server errors can be retried.
  if (status === 429 || (status >= 500 && status <= 599)) {
    return true;
  }

  // Temporary network failures.
  const retryableCodes = [
    "ECONNRESET",
    "ECONNREFUSED",
    "ETIMEDOUT",
    "EAI_AGAIN"
  ];

  if (retryableCodes.includes(error?.code)) {
    return true;
  }

  // Explicit timeout errors.
  if (error?.name === "TimeoutError") {
    return true;
  }

  return false;
}
