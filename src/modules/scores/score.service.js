const db = require('../../db/database');
const AppError = require('../../utils/appError');
const { assertRequired, assertPositiveNumber } = require('../../utils/validation');
const studentService = require('../students/student.service');

function mapScore(row) {
  return {
    id: row.id,
    studentId: row.student_id,
    examId: row.exam_id,
    score: row.score,
    createdAt: row.created_at,
    studentName: row.student_name,
    examTitle: row.exam_title,
    examSubject: row.exam_subject
  };
}

function listScores() {
  const rows = db.prepare(
    `SELECT s.*, st.full_name AS student_name, e.title AS exam_title, e.subject AS exam_subject
     FROM scores s
     JOIN students st ON st.id = s.student_id
     JOIN exams e ON e.id = s.exam_id
     ORDER BY s.created_at DESC, s.id DESC`
  ).all();

  return rows.map(mapScore);
}

function createScore(payload) {
  assertRequired(payload, ['studentId', 'examId', 'score']);

  const studentId = Number(payload.studentId);
  const examId = Number(payload.examId);
  const score = Number(payload.score);

  if (!Number.isInteger(studentId) || studentId <= 0) {
    throw new AppError('studentId must be a positive integer', 400);
  }
  if (!Number.isInteger(examId) || examId <= 0) {
    throw new AppError('examId must be a positive integer', 400);
  }

  assertPositiveNumber(score, 'score');

  const student = db.prepare('SELECT id FROM students WHERE id = ?').get(studentId);
  if (!student) {
    throw new AppError('studentId does not reference an existing student', 400);
  }

  const exam = db.prepare('SELECT id, max_score FROM exams WHERE id = ?').get(examId);
  if (!exam) {
    throw new AppError('examId does not reference an existing exam', 400);
  }

  if (score > exam.max_score) {
    throw new AppError(`score cannot exceed exam maxScore (${exam.max_score})`, 400);
  }

  try {
    const result = db.prepare(
      `INSERT INTO scores (student_id, exam_id, score)
       VALUES (?, ?, ?)`
    ).run(studentId, examId, score);

    studentService.recomputeStudentAverageScore(studentId);

    const row = db.prepare(
      `SELECT s.*, st.full_name AS student_name, e.title AS exam_title, e.subject AS exam_subject
       FROM scores s
       JOIN students st ON st.id = s.student_id
       JOIN exams e ON e.id = s.exam_id
       WHERE s.id = ?`
    ).get(result.lastInsertRowid);

    return mapScore(row);
  } catch (error) {
    if (error.code && error.code.includes('UNIQUE')) {
      throw new AppError('A score for this student and exam already exists', 409);
    }
    throw error;
  }
}

module.exports = {
  listScores,
  createScore
};
