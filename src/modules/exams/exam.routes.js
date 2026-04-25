const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { requireRole } = require('../../middleware/auth');
const controller = require('./exam.controller');

const router = express.Router();

router.get('/', asyncHandler(controller.listExams));
router.post('/', requireRole('admin', 'teacher'), asyncHandler(controller.createExam));

module.exports = router;
