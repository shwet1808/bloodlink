const { recordDonation, listDonations } = require('../services/donations');
const { getDashboardStats } = require('../services/admin');

async function recordDonationController(req, res) {
  const donation = await recordDonation(req.body);
  res.status(201).json({ success: true, data: donation });
}

async function listDonationsController(req, res) {
  const donations = await listDonations();
  res.json({ success: true, data: donations });
}

async function getDashboardController(req, res) {
  const stats = await getDashboardStats();
  res.json({ success: true, data: stats });
}

module.exports = { recordDonationController, listDonationsController, getDashboardController };