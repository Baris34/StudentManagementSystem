const AppError = require('./appError');

const VALID_ROLES = ['admin', 'teacher', 'student'];
const VALID_STATUS = ['active', 'at-risk', 'graduated'];

function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function assertRequired(payload, fields) {
  const missing = fields.filter((field) => payload[field] === undefined || payload[field] === null || payload[field] === '');
  if (missing.length) {
    throw new AppError(`Missing required fields: ${missing.join(', ')}`, 400);
  }
}

function assertNumberInRange(value, fieldName, min, max) {
  if (typeof value !== 'number' || Number.isNaN(value) || value < min || value > max) {
    throw new AppError(`${fieldName} must be a number between ${min} and ${max}`, 400);
  }
}

function assertPositiveNumber(value, fieldName) {
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
    throw new AppError(`${fieldName} must be a non-negative number`, 400);
  }
}

function assertRole(role) {
  if (!VALID_ROLES.includes(role)) {
    throw new AppError(`role must be one of: ${VALID_ROLES.join(', ')}`, 400);
  }
}

function assertStatus(status) {
  if (!VALID_STATUS.includes(status)) {
    throw new AppError(`status must be one of: ${VALID_STATUS.join(', ')}`, 400);
  }
}

function assertEmail(email, field = 'email') {
  if (!isEmail(email)) {
    throw new AppError(`${field} must be a valid email`, 400);
  }
}

module.exports = {
  VALID_ROLES,
  VALID_STATUS,
  assertRequired,
  assertNumberInRange,
  assertPositiveNumber,
  assertRole,
  assertStatus,
  assertEmail
};
