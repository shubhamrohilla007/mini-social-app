const ExpressError = require('../utils/ExpressError');

// Runs when no route matched. Registered after all routes, just before the error handler.
module.exports = (req, res, next) => {
  next(new ExpressError(404, `Route ${req.method} ${req.originalUrl} not found`));
};
