const bcrypt = require('bcryptjs');
const db = require('../src/db/database');
const { initializeSchema } = require('../src/db/schema');
const { recomputeStudentAverageScore } = require('../src/modules/students/student.service');

const SALT_ROUNDS = 10;

function seedUsers() {
  const users = [
    { fullName: 'System Admin', email: 'admin@school.local', password: 'Admin123!', role: 'admin' },
    { fullName: 'Primary Teacher', email: 'teacher@school.local', password: 'Teacher123!', role: 'teacher' },
    { fullName: 'Aylin Demir', email: 'aylin.demir@student.local', password: 'Student123!', role: 'student' },
    { fullName: 'Can Yilmaz', email: 'can.yilmaz@student.local', password: 'Student123!', role: 'student' }
  ];

  const insertUser = db.prepare(
    'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  );

  for (const user of users) {
    insertUser.run(user.fullName, user.email, bcrypt.hashSync(user.password, SALT_ROUNDS), user.role);
  }
}

function seedStudents() {
  const students = [
    ['Aylin Demir', 'aylin.demir@student.local', '555-0101', '10-A', 'Mehmet Demir', '555-1101', 96, 'active'],
    ['Can Yilmaz', 'can.yilmaz@student.local', '555-0102', '10-A', 'Ayse Yilmaz', '555-1102', 91, 'active'],
    ['Elif Kaya', 'elif.kaya@student.local', '555-0103', '10-A', 'Hakan Kaya', '555-1103', 73, 'at-risk'],
    ['Mert Acar', 'mert.acar@student.local', '555-0104', '10-A', 'Selin Acar', '555-1104', 82, 'active'],
    ['Naz Eren', 'naz.eren@student.local', '555-0113', '10-A', 'Bora Eren', '555-1113', 89, 'active'],
    ['Okan Alp', 'okan.alp@student.local', '555-0114', '10-A', 'Gizem Alp', '555-1114', 61, 'at-risk'],
    ['Derya Celik', 'derya.celik@student.local', '555-0105', '10-B', 'Ali Celik', '555-1105', 88, 'active'],
    ['Ege Oz', 'ege.oz@student.local', '555-0106', '10-B', 'Banu Oz', '555-1106', 67, 'at-risk'],
    ['Sena Kurt', 'sena.kurt@student.local', '555-0107', '10-B', 'Taner Kurt', '555-1107', 94, 'active'],
    ['Burak Tas', 'burak.tas@student.local', '555-0108', '10-B', 'Dilek Tas', '555-1108', 79, 'active'],
    ['Lara Inan', 'lara.inan@student.local', '555-0115', '10-B', 'Yasemin Inan', '555-1115', 92, 'active'],
    ['Arda Koc', 'arda.koc@student.local', '555-0116', '10-B', 'Recep Koc', '555-1116', 64, 'at-risk'],
    ['Zeynep Aras', 'zeynep.aras@student.local', '555-0109', '11-A', 'Cem Aras', '555-1109', 98, 'active'],
    ['Emir Han', 'emir.han@student.local', '555-0110', '11-A', 'Gul Han', '555-1110', 70, 'at-risk'],
    ['Ipek Ozturk', 'ipek.ozturk@student.local', '555-0111', '11-A', 'Murat Ozturk', '555-1111', 86, 'active'],
    ['Kerem Gunes', 'kerem.gunes@student.local', '555-0112', '11-A', 'Nazan Gunes', '555-1112', 63, 'at-risk'],
    ['Melis Polat', 'melis.polat@student.local', '555-0117', '11-A', 'Suat Polat', '555-1117', 90, 'active'],
    ['Yigit Aydin', 'yigit.aydin@student.local', '555-0118', '11-A', 'Nermin Aydin', '555-1118', 58, 'at-risk']
  ];

  const insertStudent = db.prepare(
    `INSERT INTO students (
      full_name, email, phone, class_name, parent_name, parent_phone, attendance_rate, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const student of students) {
    insertStudent.run(...student);
  }
}

function seedExams() {
  const exams = [
    ['Math Midterm', 'Mathematics', '10-A', '2026-02-10', 100],
    ['History Quiz', 'History', '10-A', '2026-03-12', 100],
    ['Science Midterm', 'Science', '10-B', '2026-02-15', 100],
    ['Biology Practice', 'Biology', '10-B', '2026-03-10', 100],
    ['English Quiz', 'English', '11-A', '2026-02-20', 100],
    ['Physics Midterm', 'Physics', '11-A', '2026-03-14', 100]
  ];

  const insertExam = db.prepare(
    'INSERT INTO exams (title, subject, class_name, exam_date, max_score) VALUES (?, ?, ?, ?, ?)'
  );

  for (const exam of exams) {
    insertExam.run(...exam);
  }
}

function seedScores() {
  const studentIds = db.prepare('SELECT id, class_name FROM students ORDER BY id').all();
  const exams = db.prepare('SELECT id, class_name FROM exams ORDER BY id').all();

  const classScoreProfiles = {
    '10-A': [88, 92, 54, 77, 65, 84],
    '10-B': [80, 58, 90, 69, 73, 61],
    '11-A': [95, 60, 84, 52, 90, 71]
  };

  const insertScore = db.prepare('INSERT INTO scores (student_id, exam_id, score) VALUES (?, ?, ?)');

  for (const student of studentIds) {
    for (const exam of exams) {
      if (exam.class_name !== student.class_name) {
        continue;
      }

      const profile = classScoreProfiles[student.class_name] || [70, 65, 75, 60];
      const idx = (student.id + exam.id) % profile.length;
      const score = profile[idx];
      insertScore.run(student.id, exam.id, score);
    }
  }

  for (const student of studentIds) {
    recomputeStudentAverageScore(student.id);
  }
}

function clearTables() {
  db.exec(`
    DELETE FROM scores;
    DELETE FROM exams;
    DELETE FROM students;
    DELETE FROM users;
    DELETE FROM sqlite_sequence WHERE name IN ('scores', 'exams', 'students', 'users');
  `);
}

function main() {
  initializeSchema();

  const run = db.transaction(() => {
    clearTables();
    seedUsers();
    seedStudents();
    seedExams();
    seedScores();
  });

  run();

  const stats = db.prepare(
    `SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM students) AS students,
      (SELECT COUNT(*) FROM exams) AS exams,
      (SELECT COUNT(*) FROM scores) AS scores,
      (SELECT COUNT(*) FROM students WHERE status = 'at-risk') AS at_risk`
  ).get();

  console.log('Seed complete:', stats);
  console.log('Default credentials:');
  console.log('- Admin: admin@school.local / Admin123!');
  console.log('- Teacher: teacher@school.local / Teacher123!');
  console.log('- Student: aylin.demir@student.local / Student123!');
}

main();
