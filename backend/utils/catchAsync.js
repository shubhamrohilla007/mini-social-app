// Wraps an async route handler / middleware so any rejected promise is passed to next().
// Express 4 does not do this by itself, and without it an error in an async function
// would crash the request instead of reaching the error handler.
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
