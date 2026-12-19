const express = require('express');
const router = express.Router();
const { listBanksController, createBankController, updateBankController, deleteBankController, getStockController, updateStockController, getBanksForApprovalController } = require('../controllers/bloodBanks');
const { createBankSchema, updateBankSchema, updateStockSchema } = require('../validators/bloodBanks');
const { authRequired, requireRole } = require('../middleware/auth');
const { validate, asyncHandler } = require('../utils/validate');

router.get('/', authRequired, asyncHandler(listBanksController));
router.get('/stock', authRequired, asyncHandler(getStockController));
router.get('/approval-options', authRequired, requireRole('admin'), asyncHandler(getBanksForApprovalController));

router.post('/', authRequired, requireRole('admin'), validate(createBankSchema), asyncHandler(createBankController));
router.put('/:id', authRequired, requireRole('admin'), validate(updateBankSchema), asyncHandler(updateBankController));
router.delete('/:id', authRequired, requireRole('admin'), asyncHandler(deleteBankController));
router.put('/stock/:bankId', authRequired, requireRole('admin'), validate(updateStockSchema), asyncHandler(updateStockController));

module.exports = router;