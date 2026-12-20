const express = require('express');
const router = express.Router();
const { listBanksController, createBankController, updateBankController, deleteBankController, getStockController, updateStockController, getBanksForApprovalController } = require('../controllers/bloodBanks');
const { createBankSchema, updateBankSchema, updateStockSchema } = require('../validators/bloodBanks');
const { authRequired, requireRole } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

// Lists all blood banks.
router.get('/', authRequired, asyncHandler(listBanksController));
// Lists blood stock across banks with optional filters.
router.get('/stock', authRequired, asyncHandler(getStockController));
// Lists blood banks that have enough stock to fulfill a request.
router.get('/approval-options', authRequired, requireRole('admin'), asyncHandler(getBanksForApprovalController));

// Creates a new blood bank.
router.post('/', authRequired, requireRole('admin'), validate(createBankSchema), asyncHandler(createBankController));
// Updates an existing blood bank.
router.put('/:id', authRequired, requireRole('admin'), validate(updateBankSchema), asyncHandler(updateBankController));
// Deletes a blood bank.
router.delete('/:id', authRequired, requireRole('admin'), asyncHandler(deleteBankController));
// Updates blood stock units for a bank and blood group.
router.put('/stock/:bankId', authRequired, requireRole('admin'), validate(updateStockSchema), asyncHandler(updateStockController));

module.exports = router;