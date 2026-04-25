const AppError = require('./appError');

function parsePositiveInt(value, fieldName = 'id') {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`${fieldName} must be a positive integer`, 400);
  }
  return parsed;
}

module.exports = {
  parsePositiveInt
};
