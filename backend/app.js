const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { clientUrls } = require('./config/env');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

// app.js only builds the Express app (no database, no listen), which keeps it easy to test.
const app = express();

// Render sits behind a proxy; this makes req.ip (used by the rate limiter) the real client IP.
app.set('trust proxy', 1);

app.use(helmet()); // sets secure HTTP headers
app.use(
  cors({
    origin: (origin, cb) =>
      !origin || clientUrls.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS')),
  })
);
app.use(express.json({ limit: '1mb' }));

// Slows down password guessing on signup / login.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});

app.get('/', (req, res) => res.json({ status: 'ok', service: 'mini-social-api' }));
app.use('/api/auth', authLimiter, require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));

// Order matters: unknown routes -> 404, then the error handler catches everything else.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
