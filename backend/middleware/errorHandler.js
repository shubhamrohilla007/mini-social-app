const { isProduction } = require('../config/env');

// CENTRAL ERROR HANDLER - the last middleware in app.js.
// Every error (thrown, passed to next(), or from catchAsync) ends up here, and every error
// response has the same shape: { message } (plus a stack trace outside production).
// Express recognises an error handler by its 4 arguments, so `next` must stay in the signature.
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  if (err.isOperational) {
    // Expected error thrown by our own code via ExpressError - use it as is.
  } else if (err.name === 'CastError') {
    // Mongoose could not convert a value (e.g. a bad ObjectId).
    statusCode = 400;
    message = `Invalid ${err.path}`;
  } else if (err.name === 'ValidationError' && err.errors) {
    // Mongoose schema validation failed.
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.code === 11000) {
    // Duplicate key on a unique field (e.g. two signups at the same moment with one email).
    const field = Object.keys(err.keyPattern || {})[0] || 'value';
    statusCode = 409;
    message = `${field.charAt(0).toUpperCase()}${field.slice(1)} is already registered`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid session. Please log in again';
  } else if (err.name === 'MulterError') {
    // Raised by the upload middleware when a file limit is exceeded.
    statusCode = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Each image must be 5 MB or smaller'
        : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE'
          ? 'You can add up to 4 images'
          : 'Invalid file upload';
  } else if (err.type === 'entity.parse.failed') {
    // express.json() could not parse the body.
    statusCode = 400;
    message = 'Request body is not valid JSON';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  } else if (err.message === 'Not allowed by CORS') {
    statusCode = 403;
  } else {
    // Unexpected error = a bug. Log the details, but never leak them to the client in production.
    console.error(err);
    statusCode = 500;
    if (isProduction) message = 'Something went wrong on our side. Please try again.';
  }

  res.status(statusCode).json({
    message,
    ...(isProduction ? {} : { stack: err.stack }),
  });
};
