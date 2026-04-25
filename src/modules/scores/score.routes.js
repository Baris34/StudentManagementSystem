const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { requireRole } = require('../../middleware/auth');
const controller = require('./score.controller');

const router = express.Router();

router.get('/', asyncHandler(controller.listScores));
router.post('/', requireRole('admin', 'teacher'), asyncHandler(controller.createScore));

module.exports = router;
