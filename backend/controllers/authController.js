const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ExpressError = require('../utils/ExpressError');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

// Controllers hold the business logic. Input is already validated by the time they run,
// and errors are thrown (not handled here) so the central error handler formats them.

const signToken = (user) => jwt.sign({ id: user._id, username: user.username }, jwtSecret, { expiresIn: jwtExpiresIn });

// The only user fields the client ever receives (never the password hash).
const publicUser = (user) => ({ id: user._id, username: user.username, email: user.email, role: user.role });

const sendAuthResponse = (res, user, statusCode) =>
  res.status(statusCode).json({ token: signToken(user), user: publicUser(user) });

// POST /api/auth/signup
module.exports.signup = async (req, res) => {
  const { username, email, password } = req.body;

  // Usernames are compared case-insensitively so "Sam" and "sam" cannot both exist.
  // (The username pattern only allows letters, digits and _, so it is safe inside a RegExp.)
  const existing = await User.findOne({ $or: [{ username: new RegExp(`^${username}$`, 'i') }, { email }] });
  if (existing) {
    const field = existing.email === email ? 'Email' : 'Username';
    throw new ExpressError(409, `${field} is already registered`);
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, password: hashed });
  sendAuthResponse(res, user, 201);
};

// POST /api/auth/login
module.exports.login = async (req, res) => {
  const { email, password } = req.body;

  // password is select:false in the model, so it has to be requested explicitly here.
  const user = await User.findOne({ email }).select('+password');
  const passwordOk = user && (await bcrypt.compare(password, user.password));

  // Same message for "no such email" and "wrong password" so attackers cannot tell which emails exist.
  if (!passwordOk) throw new ExpressError(401, 'Incorrect email or password');

  sendAuthResponse(res, user, 200);
};

// GET /api/auth/me - lets the frontend restore the session from a saved token
module.exports.getMe = async (req, res) => {
  res.json({ user: publicUser(req.user) });
};
