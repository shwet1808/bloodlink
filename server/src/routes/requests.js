const express = require('express');
const router = express.Router();
const { createRequestController, getMyRequestsController, listAllRequestsController, updateRequestStatusController } = require('../controllers/requests');
const { createRequestSchema, approveRequestSchema, listRequestsSchema } = require('../validators/requests');
const { authRequired, requireRole } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

router.post('/', authRequired, requireRole('requester'), validate(createRequestSchema), asyncHandler(createRequestController));
router.get('/me', authRequired, requireRole('requester'), asyncHandler(getMyRequestsController));

router.get('/', authRequired, requireRole('admin'), validate(listRequestsSchema), asyncHandler(listAllRequestsController));
router.put('/:id/status', authRequired, requireRole('admin'), validate(approveRequestSchema), asyncHandler(updateRequestStatusController));

module.exports = router;