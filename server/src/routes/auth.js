const express = require('express');
const router = express.Router();
const { registerController, loginController, meController } = require('../controllers/auth');
const { registerSchema, loginSchema } = require('../validators/auth');
const { authRequired } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

// Registers a new donor or requester account.
router.post('/register', validate(registerSchema), asyncHandler(registerController));
// Authenticates a user and returns a JWT token.
router.post('/login', validate(loginSchema), asyncHandler(loginController));
// Returns the currently authenticated user profile.
router.get('/me', authRequired, asyncHandler(meController));

module.exports = router;