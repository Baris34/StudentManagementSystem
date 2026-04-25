const db = require('../../db/database');
const AppError = require('../../utils/appError');
const { assertRequired, assertPositiveNumber } = require('../../utils/validation');

function mapExam(row) {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    className: row.class_name,
    examDate: row.exam_date,
    maxScore: row.max_score,
    createdAt: row.created_at
  };
}

function listExams() {
  const rows = db.prepare('SELECT * FROM exams ORDER BY exam_date DESC, id DESC').all();
  return rows.map(mapExam);
}

function createExam(payload) {
  assertRequired(payload, ['title', 'subject', 'className', 'examDate']);

  if (Number.isNaN(new Date(payload.examDate).getTime())) {
    throw new AppError('examDate must be a valid date string', 400);
  }

  const maxScore = payload.maxScore === undefined ? 100 : Number(payload.maxScore);
  assertPositiveNumber(maxScore, 'maxScore');
  if (maxScore === 0) {
    throw new AppError('maxScore must be greater than 0', 400);
  }

  const result = db.prepare(
    `INSERT INTO exams (title, subject, class_name, exam_date, max_score)
     VALUES (?, ?, ?, ?, ?)`
  ).run(payload.title, payload.subject, payload.className, payload.examDate, maxScore);

  const row = db.prepare('SELECT * FROM exams WHERE id = ?').get(result.lastInsertRowid);
  return mapExam(row);
}

function getExamById(examId) {
  const row = db.prepare('SELECT * FROM exams WHERE id = ?').get(examId);
  if (!row) {
    throw new AppError('Exam not found', 404);
  }
  return mapExam(row);
}

module.exports = {
  listExams,
  createExam,
  getExamById
};
