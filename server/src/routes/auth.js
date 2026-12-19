const express = require('express');
const router = express.Router();
const { registerController, loginController, meController } = require('../controllers/auth');
const { registerSchema, loginSchema } = require('../validators/auth');
const { authRequired } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

router.post('/register', validate(registerSchema), asyncHandler(registerController));
router.post('/login', validate(loginSchema), asyncHandler(loginController));
router.get('/me', authRequired, asyncHandler(meController));

module.exports = router;