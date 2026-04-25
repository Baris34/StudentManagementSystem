const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { requireAuth } = require('../../middleware/auth');
const authService = require('./auth.service');
const controller = require('./auth.controller');

const router = express.Router();

router.post(
  '/register',
  (req, res, next) => {
    if (authService.canRegisterWithoutAdmin()) {
      return next();
    }
    return requireAuth(req, res, next);
  },
  asyncHandler(controller.register)
);

router.post('/login', asyncHandler(controller.login));

module.exports = router;
