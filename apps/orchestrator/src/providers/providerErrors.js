
export function isRetryableProviderError(error) {
  const status = error?.status ?? error?.statusCode;

  // Authentication and invalid-request errors are permanent.
  if ([400, 401, 403, 404, 422].includes(status)) {
    return false;
  }

  // Rate limits and temporary server failures.
  if (status === 429 || (status >= 500 && status <= 599)) {
    return true;
  }

  // Network connection failures.
  const retryableCodes = [
    "ECONNRESET",
    "ECONNREFUSED",
    "ETIMEDOUT",
    "EAI_AGAIN"
  ];

  if (retryableCodes.includes(error?.code)) {
    return true;
  }

  // Timeout errors.
  if (error?.name === "TimeoutError") {
    return true;
  }

  return false;
}
