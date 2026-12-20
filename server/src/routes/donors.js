const express = require('express');
const router = express.Router();
const { getMeController, updateMeController, getMyDonationsController, getMatchingRequestsController, searchDonorsController } = require('../controllers/donors');
const { updateDonorSchema, searchDonorsSchema } = require('../validators/donors');
const { authRequired, requireRole } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

// Fetches the logged-in donor profile.
router.get('/me', authRequired, requireRole('donor'), asyncHandler(getMeController));
// Updates the logged-in donor profile or availability.
router.put('/me', authRequired, requireRole('donor'), validate(updateDonorSchema), asyncHandler(updateMeController));
// Fetches the logged-in donor's donation history.
router.get('/me/donations', authRequired, requireRole('donor'), asyncHandler(getMyDonationsController));
// Fetches pending blood requests matching the donor's blood group or city.
router.get('/matching-requests', authRequired, requireRole('donor'), asyncHandler(getMatchingRequestsController));
// Searches donors by blood group and city.
router.get('/search', authRequired, validate(searchDonorsSchema), asyncHandler(searchDonorsController));

module.exports = router;
