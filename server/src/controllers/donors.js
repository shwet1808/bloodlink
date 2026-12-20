const { getMyProfile, updateMyProfile, getMyDonations, searchDonors, getMatchingRequests, computeEligibility } = require('../services/donors');

// Returns the authenticated donor profile with eligibility status.
async function getMeController(req, res) {
  const profile = await getMyProfile(req.user.user_id);
  if (!profile) {
    return res.status(404).json({ success: false, message: 'Donor profile not found' });
  }
  const eligibility = computeEligibility(profile.last_donation_date);
  res.json({ success: true, data: { ...profile, eligibility } });
}

// Updates the authenticated donor profile and availability.
async function updateMeController(req, res) {
  const profile = await updateMyProfile(req.user.user_id, req.body);
  if (!profile) {
    return res.status(404).json({ success: false, message: 'Donor profile not found' });
  }
  const eligibility = computeEligibility(profile.last_donation_date);
  res.json({ success: true, data: { ...profile, eligibility } });
}

// Returns the authenticated donor's donation history.
async function getMyDonationsController(req, res) {
  const donations = await getMyDonations(req.user.user_id);
  res.json({ success: true, data: donations });
}

// Returns pending blood requests matching the donor's blood group or city.
async function getMatchingRequestsController(req, res) {
  const requests = await getMatchingRequests(req.user.user_id);
  res.json({ success: true, data: requests });
}

// Searches donors by blood group and city with eligibility status.
async function searchDonorsController(req, res) {
  const { blood_group, city } = req.query;
  const donors = await searchDonors({ blood_group, city });
  const showPhone = req.user != null;
  const data = donors.map(d => {
    const eligibility = computeEligibility(d.last_donation_date);
    return showPhone
      ? { ...d, eligibility }
      : { ...d, phone: undefined, eligibility };
  });
  res.json({ success: true, data });
}

module.exports = { getMeController, updateMeController, getMyDonationsController, getMatchingRequestsController, searchDonorsController };
