const { createRequest, getMyRequests, listAllRequests, approveRequest, rejectRequest } = require('../services/requests');

async function createRequestController(req, res) {
  const request = await createRequest(req.user.user_id, req.body);
  res.status(201).json({ success: true, data: request });
}

async function getMyRequestsController(req, res) {
  const requests = await getMyRequests(req.user.user_id);
  res.json({ success: true, data: requests });
}

async function listAllRequestsController(req, res) {
  const requests = await listAllRequests(req.query.status);
  res.json({ success: true, data: requests });
}

async function updateRequestStatusController(req, res) {
  const { status, bank_id } = req.body;
  let request;
  if (status === 'Approved') {
    request = await approveRequest(Number(req.params.id), bank_id);
  } else if (status === 'Rejected') {
    request = await rejectRequest(Number(req.params.id));
  } else {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }
  res.json({ success: true, data: request });
}

module.exports = { createRequestController, getMyRequestsController, listAllRequestsController, updateRequestStatusController };