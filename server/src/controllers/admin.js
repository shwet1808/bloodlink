const { recordDonation, listDonations } = require('../services/donations');
const { getDashboardStats, listAllDonors, listAllRequesters } = require('../services/admin');

// Records a new blood donation and updates stock and last donation date.
async function recordDonationController(req, res) {
  const donation = await recordDonation(req.body);
  res.status(201).json({ success: true, data: donation });
}

// Lists all recorded blood donations for the admin.
async function listDonationsController(req, res) {
  const donations = await listDonations();
  res.json({ success: true, data: donations });
}

// Returns admin summary stats and chart data.
async function getDashboardController(req, res) {
  const stats = await getDashboardStats();
  res.json({ success: true, data: stats });
}

// Lists all donors for the admin directory.
async function listDonorsController(req, res) {
  const donors = await listAllDonors();
  res.json({ success: true, data: donors });
}

// Lists all requesters for the admin directory.
async function listRequestersController(req, res) {
  const requesters = await listAllRequesters();
  res.json({ success: true, data: requesters });
}

module.exports = { recordDonationController, listDonationsController, getDashboardController, listDonorsController, listRequestersController };
