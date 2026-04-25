const scoreService = require('./score.service');

async function listScores(req, res) {
  const scores = scoreService.listScores();
  res.json({ success: true, data: scores });
}

async function createScore(req, res) {
  const score = scoreService.createScore(req.body);
  res.status(201).json({ success: true, data: score });
}

module.exports = {
  listScores,
  createScore
};
