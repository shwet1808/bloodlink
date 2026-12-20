const express = require('express');
const router = express.Router();
const { recordDonationController, listDonationsController, getDashboardController, listDonorsController, listRequestersController } = require('../controllers/admin');
const { recordDonationSchema } = require('../validators/admin');
const { authRequired, requireRole } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

// Fetches admin dashboard summary metrics and chart data.
router.get('/dashboard', authRequired, requireRole('admin'), asyncHandler(getDashboardController));
// Lists all registered donors.
router.get('/donors', authRequired, requireRole('admin'), asyncHandler(listDonorsController));
// Lists all registered requesters.
router.get('/requesters', authRequired, requireRole('admin'), asyncHandler(listRequestersController));
// Records a blood donation and increments bank stock.
router.post('/donations', authRequired, requireRole('admin'), validate(recordDonationSchema), asyncHandler(recordDonationController));
// Lists all recorded blood donations.
router.get('/donations', authRequired, requireRole('admin'), asyncHandler(listDonationsController));

module.exports = router;
