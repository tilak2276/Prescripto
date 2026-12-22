export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || err.status || 500;
  console.error(`[${req.method} ${req.originalUrl}]`, err.message);

  if (res.headersSent) {
    return next(err);
  }

  const isProd = process.env.NODE_ENV === "production";
  res.status(status).json({
    success: false,
    message:
      status >= 500 && isProd
        ? "An unexpected server error occurred."
        : err.message || "Internal server error",
  });
};
