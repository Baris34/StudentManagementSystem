const AppError = require('../../utils/appError');
const authService = require('./auth.service');

async function register(req, res) {
  const noUsersYet = authService.canRegisterWithoutAdmin();

  if (!noUsersYet) {
    if (!req.user) {
      throw new AppError('Only admin can register new users', 401);
    }
    if (req.user.role !== 'admin') {
      throw new AppError('Only admin can register new users', 403);
    }
  }

  const result = authService.registerUser(req.body);
  res.status(201).json({ success: true, data: result });
}

async function login(req, res) {
  const result = authService.loginUser(req.body);
  res.json({ success: true, data: result });
}

module.exports = {
  register,
  login
};
