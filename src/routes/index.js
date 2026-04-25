const express = require('express');
const { requireAuth } = require('../middleware/auth');

const authRoutes = require('../modules/auth/auth.routes');
const studentRoutes = require('../modules/students/student.routes');
const examRoutes = require('../modules/exams/exam.routes');
const scoreRoutes = require('../modules/scores/score.routes');
const analyticsRoutes = require('../modules/analytics/analytics.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Student Management API is healthy' });
});

router.use('/auth', authRoutes);

router.use(requireAuth);
router.use('/students', studentRoutes);
router.use('/exams', examRoutes);
router.use('/scores', scoreRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
