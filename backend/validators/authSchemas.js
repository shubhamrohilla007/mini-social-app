const Joi = require('joi');

// Joi schemas describe what a valid request body looks like.
// The validate() middleware runs them before the controller is reached.

const username = Joi.string()
  .trim()
  .pattern(/^[a-zA-Z0-9_]{3,20}$/)
  .required()
  .messages({
    'string.pattern.base': 'Username must be 3-20 characters: letters, numbers or underscore',
    'string.empty': 'Enter a username',
    'any.required': 'Enter a username',
  });

const email = Joi.string()
  .trim()
  .lowercase()
  .email({ tlds: { allow: false } })
  .required()
  .messages({
    'string.email': 'Enter a valid email address',
    'string.empty': 'Enter your email',
    'any.required': 'Enter your email',
  });

module.exports.signupSchema = Joi.object({
  username,
  email,
  // bcrypt only uses the first 72 bytes, so longer passwords are rejected.
  password: Joi.string().min(6).max(72).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'string.max': 'Password must be at most 72 characters',
    'string.empty': 'Enter a password',
    'any.required': 'Enter a password',
  }),
});

module.exports.loginSchema = Joi.object({
  email,
  password: Joi.string().required().messages({
    'string.empty': 'Enter your password',
    'any.required': 'Enter your password',
  }),
});
