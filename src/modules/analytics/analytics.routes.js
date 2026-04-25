const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./analytics.controller');

const router = express.Router();

router.get('/student/:id', asyncHandler(controller.getStudentAnalytics));
router.get('/class', asyncHandler(controller.getClassAnalytics));
router.get('/dashboard', asyncHandler(controller.getDashboard));

module.exports = router;
