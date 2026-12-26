const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ExpressError = require('../utils/ExpressError');
const catchAsync = require('../utils/catchAsync');
const { jwtSecret } = require('../config/env');

// AUTHENTICATION: "who are you?"
// Reads "Authorization: Bearer <token>", verifies the JWT, loads the user from the database
// and attaches it to req.user. Use it on every route that needs a logged-in user.
//
// Loading the user (instead of trusting the token alone) means a deleted account
// stops working immediately, and req.user.role is always up to date.
module.exports.isLoggedIn = catchAsync(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new ExpressError(401, 'Please log in to continue');

  let payload;
  try {
    payload = jwt.verify(header.slice(7), jwtSecret);
  } catch (err) {
    const expired = err.name === 'TokenExpiredError';
    throw new ExpressError(401, expired ? 'Session expired. Please log in again' : 'Invalid session. Please log in again');
  }

  const user = await User.findById(payload.id);
  if (!user) throw new ExpressError(401, 'Account no longer exists. Please sign up again');

  req.user = user;
  next();
});
