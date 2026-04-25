const db = require('../../db/database');
const AppError = require('../../utils/appError');
const {
  assertRequired,
  assertNumberInRange,
  assertStatus,
  assertEmail
} = require('../../utils/validation');

function deriveStatus(attendanceRate, averageScore) {
  if (averageScore < 60 || attendanceRate < 75) {
    return 'at-risk';
  }
  return 'active';
}

function normalizeStudentInput(payload, { partial = false } = {}) {
  if (!partial) {
    assertRequired(payload, [
      'fullName',
      'email',
      'phone',
      'className',
      'parentName',
      'parentPhone',
      'attendanceRate'
    ]);
  }

  if (payload.email !== undefined) {
    assertEmail(payload.email, 'email');
  }

  if (payload.attendanceRate !== undefined) {
    assertNumberInRange(Number(payload.attendanceRate), 'attendanceRate', 0, 100);
    payload.attendanceRate = Number(payload.attendanceRate);
  }

  if (payload.averageScore !== undefined) {
    assertNumberInRange(Number(payload.averageScore), 'averageScore', 0, 100);
    payload.averageScore = Number(payload.averageScore);
  }

  if (payload.status !== undefined) {
    assertStatus(payload.status);
  }

  return payload;
}

function toDbColumns(payload) {
  return {
    full_name: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    class_name: payload.className,
    parent_name: payload.parentName,
    parent_phone: payload.parentPhone,
    attendance_rate: payload.attendanceRate,
    average_score: payload.averageScore,
    status: payload.status
  };
}

function mapStudent(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    className: row.class_name,
    parentName: row.parent_name,
    parentPhone: row.parent_phone,
    attendanceRate: row.attendance_rate,
    averageScore: row.average_score,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function listStudents() {
  const rows = db
    .prepare('SELECT * FROM students ORDER BY created_at DESC, id DESC')
    .all();
  return rows.map(mapStudent);
}

function getStudentById(studentId) {
  const row = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  if (!row) {
    throw new AppError('Student not found', 404);
  }
  return mapStudent(row);
}

function createStudent(payload) {
  const input = normalizeStudentInput({ ...payload });
  const averageScore = input.averageScore ?? 0;
  const status = input.status ?? deriveStatus(input.attendanceRate, averageScore);
  const record = toDbColumns({ ...input, averageScore, status });

  try {
    const result = db
      .prepare(
        `INSERT INTO students (
          full_name, email, phone, class_name, parent_name, parent_phone,
          attendance_rate, average_score, status
        ) VALUES (@full_name, @email, @phone, @class_name, @parent_name, @parent_phone, @attendance_rate, @average_score, @status)`
      )
      .run(record);

    return getStudentById(result.lastInsertRowid);
  } catch (error) {
    if (error.code && error.code.includes('UNIQUE')) {
      throw new AppError('A student with this email already exists', 409);
    }
    throw error;
  }
}

function updateStudent(studentId, payload) {
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  if (!existing) {
    throw new AppError('Student not found', 404);
  }

  const input = normalizeStudentInput({ ...payload }, { partial: true });

  const merged = {
    full_name: input.fullName ?? existing.full_name,
    email: input.email ?? existing.email,
    phone: input.phone ?? existing.phone,
    class_name: input.className ?? existing.class_name,
    parent_name: input.parentName ?? existing.parent_name,
    parent_phone: input.parentPhone ?? existing.parent_phone,
    attendance_rate:
      input.attendanceRate !== undefined ? input.attendanceRate : existing.attendance_rate,
    average_score: input.averageScore !== undefined ? input.averageScore : existing.average_score,
    status: input.status ?? existing.status,
    id: studentId
  };

  if (payload.status === undefined && merged.status !== 'graduated') {
    merged.status = deriveStatus(merged.attendance_rate, merged.average_score);
  }

  try {
    db.prepare(
      `UPDATE students
       SET full_name = @full_name,
           email = @email,
           phone = @phone,
           class_name = @class_name,
           parent_name = @parent_name,
           parent_phone = @parent_phone,
           attendance_rate = @attendance_rate,
           average_score = @average_score,
           status = @status,
           updated_at = datetime('now')
       WHERE id = @id`
    ).run(merged);
  } catch (error) {
    if (error.code && error.code.includes('UNIQUE')) {
      throw new AppError('A student with this email already exists', 409);
    }
    throw error;
  }

  return getStudentById(studentId);
}

function deleteStudent(studentId) {
  const result = db.prepare('DELETE FROM students WHERE id = ?').run(studentId);
  if (!result.changes) {
    throw new AppError('Student not found', 404);
  }
}

function recomputeStudentAverageScore(studentId) {
  const student = db
    .prepare('SELECT id, attendance_rate, status FROM students WHERE id = ?')
    .get(studentId);

  if (!student) {
    throw new AppError('Student not found', 404);
  }

  const row = db
    .prepare(
      `SELECT ROUND(COALESCE(AVG((s.score / e.max_score) * 100), 0), 2) AS average_score
       FROM scores s
       JOIN exams e ON e.id = s.exam_id
       WHERE s.student_id = ?`
    )
    .get(studentId);

  const averageScore = Number(row.average_score || 0);
  const nextStatus = student.status === 'graduated'
    ? 'graduated'
    : deriveStatus(student.attendance_rate, averageScore);

  db.prepare(
    `UPDATE students
     SET average_score = ?, status = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(averageScore, nextStatus, studentId);

  return getStudentById(studentId);
}

function getStudentByEmail(email) {
  const row = db.prepare('SELECT * FROM students WHERE email = ?').get(email);
  if (!row) {
    throw new AppError('Student profile not found for this user', 404);
  }
  return mapStudent(row);
}

module.exports = {
  listStudents,
  getStudentById,
  getStudentByEmail,
  createStudent,
  updateStudent,
  deleteStudent,
  recomputeStudentAverageScore,
  deriveStatus
};
