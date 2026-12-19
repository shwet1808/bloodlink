const express = require('express');
const router = express.Router();
const { recordDonationController, listDonationsController, getDashboardController } = require('../controllers/admin');
const { recordDonationSchema } = require('../validators/admin');
const { authRequired, requireRole } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

router.get('/dashboard', authRequired, requireRole('admin'), asyncHandler(getDashboardController));
router.post('/donations', authRequired, requireRole('admin'), validate(recordDonationSchema), asyncHandler(recordDonationController));
router.get('/donations', authRequired, requireRole('admin'), asyncHandler(listDonationsController));

module.exports = router;