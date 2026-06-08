/**
 * Centralized error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error Stack:', err.stack || err);

  // Default to 500 Internal Server Error unless set otherwise
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server error occurred',
    // Only display details in non-production environments
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
