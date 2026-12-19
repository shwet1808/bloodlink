const express = require('express');
const router = express.Router();
const { getMeController, updateMeController, getMyDonationsController, searchDonorsController } = require('../controllers/donors');
const { updateDonorSchema, searchDonorsSchema } = require('../validators/donors');
const { authRequired, requireRole } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

router.get('/me', authRequired, requireRole('donor'), asyncHandler(getMeController));
router.put('/me', authRequired, requireRole('donor'), validate(updateDonorSchema), asyncHandler(updateMeController));
router.get('/me/donations', authRequired, requireRole('donor'), asyncHandler(getMyDonationsController));
router.get('/search', authRequired, validate(searchDonorsSchema), asyncHandler(searchDonorsController));

module.exports = router;