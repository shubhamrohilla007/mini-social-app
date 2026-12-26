// Custom error that carries an HTTP status code.
// Throw it anywhere: throw new ExpressError(404, 'Post not found');
// The central error handler turns it into a clean JSON response.
class ExpressError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // marks an expected error (bad input, not found...) as opposed to a bug
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ExpressError;
