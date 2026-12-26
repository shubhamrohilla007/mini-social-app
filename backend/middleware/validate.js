const mongoose = require('mongoose');
const ExpressError = require('../utils/ExpressError');

// validate(schema) -> middleware that checks req.body against a Joi schema.
// - abortEarly:false  reports every problem at once
// - stripUnknown:true silently drops fields we did not ask for
// On success req.body is replaced with the cleaned (trimmed, defaulted) value.
module.exports.validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    const message = error.details.map((d) => d.message).join(', ');
    throw new ExpressError(400, message);
  }
  req.body = value;
  next();
};

// validateObjectId('id', 'commentId') -> rejects malformed MongoDB ids with a 400
// before they reach the database (which would otherwise throw a CastError).
module.exports.validateObjectId =
  (...paramNames) =>
  (req, res, next) => {
    for (const name of paramNames) {
      if (!mongoose.isValidObjectId(req.params[name])) throw new ExpressError(400, `Invalid ${name}`);
    }
    next();
  };
