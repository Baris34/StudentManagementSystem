const db = require('./database');

function initializeSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      class_name TEXT NOT NULL,
      parent_name TEXT NOT NULL,
      parent_phone TEXT NOT NULL,
      attendance_rate REAL NOT NULL CHECK (attendance_rate >= 0 AND attendance_rate <= 100),
      average_score REAL NOT NULL DEFAULT 0 CHECK (average_score >= 0 AND average_score <= 100),
      status TEXT NOT NULL CHECK (status IN ('active', 'at-risk', 'graduated')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      class_name TEXT NOT NULL,
      exam_date TEXT NOT NULL,
      max_score REAL NOT NULL DEFAULT 100 CHECK (max_score > 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      exam_id INTEGER NOT NULL,
      score REAL NOT NULL CHECK (score >= 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(student_id, exam_id),
      FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY(exam_id) REFERENCES exams(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_students_class_name ON students(class_name);
    CREATE INDEX IF NOT EXISTS idx_scores_student_id ON scores(student_id);
    CREATE INDEX IF NOT EXISTS idx_scores_exam_id ON scores(exam_id);
  `);
}

module.exports = {
  initializeSchema
};
