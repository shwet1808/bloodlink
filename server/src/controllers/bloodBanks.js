const { listBanks, createBank, updateBank, deleteBank, getStock, updateStock, getBanksWithStockForGroup } = require('../services/bloodBanks');

async function listBanksController(req, res) {
  const banks = await listBanks(req.query.city);
  res.json({ success: true, data: banks });
}

async function createBankController(req, res) {
  const bank = await createBank(req.body);
  res.status(201).json({ success: true, data: bank });
}

async function updateBankController(req, res) {
  const bank = await updateBank(Number(req.params.id), req.body);
  if (!bank) {
    return res.status(404).json({ success: false, message: 'Blood bank not found' });
  }
  res.json({ success: true, data: bank });
}

async function deleteBankController(req, res) {
  await deleteBank(Number(req.params.id));
  res.json({ success: true, message: 'Blood bank deleted' });
}

async function getStockController(req, res) {
  const stock = await getStock(req.query.blood_group, req.query.city);
  res.json({ success: true, data: stock });
}

async function updateStockController(req, res) {
  const stock = await updateStock(Number(req.params.bankId), req.body.blood_group, req.body.units_available);
  if (!stock) {
    return res.status(404).json({ success: false, message: 'Stock record not found' });
  }
  res.json({ success: true, data: stock });
}

async function getBanksForApprovalController(req, res) {
  const { blood_group, units_needed } = req.query;
  if (!blood_group || !units_needed) {
    return res.status(400).json({ success: false, message: 'blood_group and units_needed required' });
  }
  const banks = await getBanksWithStockForGroup(blood_group, Number(units_needed));
  res.json({ success: true, data: banks });
}

module.exports = { listBanksController, createBankController, updateBankController, deleteBankController, getStockController, updateStockController, getBanksForApprovalController };