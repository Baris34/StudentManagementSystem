const bcrypt = require('bcryptjs');
const db = require('../../db/database');
const AppError = require('../../utils/appError');
const { signAuthToken } = require('../../utils/jwt');
const { assertRequired, assertRole, assertEmail } = require('../../utils/validation');

const SALT_ROUNDS = 10;

function mapUser(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at
  };
}

function countUsers() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  return row.count;
}

function canRegisterWithoutAdmin() {
  return countUsers() === 0;
}

function registerUser(payload) {
  assertRequired(payload, ['fullName', 'email', 'password', 'role']);
  assertEmail(payload.email);
  assertRole(payload.role);

  if (payload.password.length < 6) {
    throw new AppError('password must be at least 6 characters', 400);
  }

  const passwordHash = bcrypt.hashSync(payload.password, SALT_ROUNDS);

  try {
    const result = db.prepare(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES (?, ?, ?, ?)`
    ).run(payload.fullName, payload.email, passwordHash, payload.role);

    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    const user = mapUser(row);
    const token = signAuthToken({ sub: user.id, email: user.email, role: user.role });

    return { user, token };
  } catch (error) {
    if (error.code && error.code.includes('UNIQUE')) {
      throw new AppError('A user with this email already exists', 409);
    }
    throw error;
  }
}

function loginUser(payload) {
  assertRequired(payload, ['email', 'password']);
  assertEmail(payload.email);

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(payload.email);
  if (!row) {
    throw new AppError('Invalid email or password', 401);
  }

  const passwordOk = bcrypt.compareSync(payload.password, row.password_hash);
  if (!passwordOk) {
    throw new AppError('Invalid email or password', 401);
  }

  const user = mapUser(row);
  const token = signAuthToken({ sub: user.id, email: user.email, role: user.role });
  return { user, token };
}

module.exports = {
  registerUser,
  loginUser,
  canRegisterWithoutAdmin
};
