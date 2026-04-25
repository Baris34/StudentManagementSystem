const db = require('../../db/database');
const AppError = require('../../utils/appError');
const aiAnalytics = require('../../services/aiAnalyticsService');

async function getStudentAnalytics(studentId) {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  if (!student) {
    throw new AppError('Student not found', 404);
  }

  const scoreRows = db.prepare(
    `SELECT s.score, e.max_score, e.title, e.subject, e.exam_date
     FROM scores s
     JOIN exams e ON e.id = s.exam_id
     WHERE s.student_id = ?
     ORDER BY e.exam_date ASC`
  ).all(studentId);

  const scoreBreakdown = scoreRows.map((row) => ({
    title: row.title,
    subject: row.subject,
    examDate: row.exam_date,
    score: row.score,
    maxScore: row.max_score,
    percent: Number(((row.score / row.max_score) * 100).toFixed(2))
  }));

  const studentDto = {
    id: student.id,
    fullName: student.full_name,
    className: student.class_name,
    attendanceRate: student.attendance_rate,
    averageScore: student.average_score,
    status: student.status
  };

  const aiInsights = await aiAnalytics.analyzeStudent({
    student: studentDto,
    scoreBreakdown
  });

  return {
    student: studentDto,
    scoreBreakdown,
    insights: aiInsights
  };
}

async function getClassAnalytics() {
  const classRows = db.prepare(
    `SELECT
      class_name,
      COUNT(*) AS student_count,
      ROUND(AVG(average_score), 2) AS class_average,
      SUM(CASE WHEN status = 'at-risk' THEN 1 ELSE 0 END) AS at_risk_count
     FROM students
     GROUP BY class_name
     ORDER BY class_name ASC`
  ).all();

  const classes = await Promise.all(classRows.map(async (classRow) => {
    const students = db.prepare(
      `SELECT id, full_name, attendance_rate, average_score, status
       FROM students
       WHERE class_name = ?`
    ).all(classRow.class_name).map((student) => ({
      id: student.id,
      fullName: student.full_name,
      attendanceRate: student.attendance_rate,
      averageScore: student.average_score,
      status: student.status
    }));

    const subjectPerformance = db.prepare(
      `SELECT
         e.subject AS subject,
         ROUND(AVG((s.score / e.max_score) * 100), 2) AS average_percent
       FROM scores s
       JOIN students st ON st.id = s.student_id
       JOIN exams e ON e.id = s.exam_id
       WHERE st.class_name = ?
       GROUP BY e.subject
       ORDER BY average_percent ASC`
    ).all(classRow.class_name).map((item) => ({
      subject: item.subject,
      averagePercent: Number(item.average_percent || 0)
    }));

    return {
      className: classRow.class_name,
      studentCount: classRow.student_count,
      classAverage: classRow.class_average || 0,
      atRiskCount: classRow.at_risk_count || 0,
      insights: await aiAnalytics.analyzeClass({
        className: classRow.class_name,
        students,
        classAverage: classRow.class_average || 0,
        atRiskCount: classRow.at_risk_count || 0,
        subjectPerformance
      })
    };
  }));

  return {
    totalClasses: classes.length,
    classes
  };
}

function getDashboardMetrics() {
  const counts = db.prepare(
    `SELECT
      (SELECT COUNT(*) FROM students) AS total_students,
      (SELECT COUNT(*) FROM exams) AS total_exams,
      (SELECT COUNT(*) FROM scores) AS total_scores,
      (SELECT COUNT(*) FROM students WHERE status = 'at-risk') AS at_risk_students,
      (SELECT ROUND(AVG(average_score), 2) FROM students) AS school_average`
  ).get();

  return {
    totalStudents: counts.total_students,
    totalExams: counts.total_exams,
    totalScores: counts.total_scores,
    atRiskStudents: counts.at_risk_students,
    schoolAverage: counts.school_average || 0
  };
}

module.exports = {
  getStudentAnalytics,
  getClassAnalytics,
  getDashboardMetrics
};
