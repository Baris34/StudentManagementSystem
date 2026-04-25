const analyticsService = require('./analytics.service');
const { parsePositiveInt } = require('../../utils/parse');

async function getStudentAnalytics(req, res) {
  const data = await analyticsService.getStudentAnalytics(parsePositiveInt(req.params.id, 'student id'));
  res.json({ success: true, data });
}

async function getClassAnalytics(req, res) {
  const data = await analyticsService.getClassAnalytics();
  res.json({ success: true, data });
}

async function getDashboard(req, res) {
  const data = analyticsService.getDashboardMetrics();
  res.json({ success: true, data });
}

module.exports = {
  getStudentAnalytics,
  getClassAnalytics,
  getDashboard
};
