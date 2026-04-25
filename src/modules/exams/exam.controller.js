const examService = require('./exam.service');

async function listExams(req, res) {
  const exams = examService.listExams();
  res.json({ success: true, data: exams });
}

async function createExam(req, res) {
  const exam = examService.createExam(req.body);
  res.status(201).json({ success: true, data: exam });
}

module.exports = {
  listExams,
  createExam
};
