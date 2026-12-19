const { register, login, getMe } = require('../services/auth');

async function registerController(req, res) {
  const result = await register(req.body);
  res.status(201).json({ success: true, data: result });
}

async function loginController(req, res) {
  const { email, password } = req.body;
  const result = await login(email, password);
  res.json({ success: true, data: result });
}

async function meController(req, res) {
  const user = await getMe(req.user.user_id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.json({ success: true, data: user });
}

module.exports = { registerController, loginController, meController };