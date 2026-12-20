const express = require('express');
const router = express.Router();
const { createRequestController, getMyRequestsController, listAllRequestsController, updateRequestStatusController } = require('../controllers/requests');
const { createRequestSchema, approveRequestSchema, listRequestsSchema } = require('../validators/requests');
const { authRequired, requireRole } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

// Submits a new blood request as a requester.
router.post('/', authRequired, requireRole('requester'), validate(createRequestSchema), asyncHandler(createRequestController));
// Lists blood requests created by the logged-in requester.
router.get('/me', authRequired, requireRole('requester'), asyncHandler(getMyRequestsController));

// Lists all blood requests for admin review.
router.get('/', authRequired, requireRole('admin'), validate(listRequestsSchema), asyncHandler(listAllRequestsController));
// Approves or rejects a pending blood request.
router.put('/:id/status', authRequired, requireRole('admin'), validate(approveRequestSchema), asyncHandler(updateRequestStatusController));

module.exports = router;