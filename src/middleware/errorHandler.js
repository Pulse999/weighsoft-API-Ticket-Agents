
export function errorHandler(err, req, res, next) {
  console.error("Application error:", err.message);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    error: "Internal server error."
  });
}
