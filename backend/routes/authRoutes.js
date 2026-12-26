const express = require('express');
const catchAsync = require('../utils/catchAsync');
const { validate } = require('../middleware/validate');
const { isLoggedIn } = require('../middleware/authentication');
const { signupSchema, loginSchema } = require('../validators/authSchemas');
const auth = require('../controllers/authController');

// Mounted at /api/auth. Routes only describe the pipeline: middleware first, controller last.
const router = express.Router();

router.post('/signup', validate(signupSchema), catchAsync(auth.signup));
router.post('/login', validate(loginSchema), catchAsync(auth.login));
router.get('/me', isLoggedIn, catchAsync(auth.getMe));

module.exports = router;
