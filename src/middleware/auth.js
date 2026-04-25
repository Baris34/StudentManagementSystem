const AppError = require('../utils/appError');
const { verifyAuthToken } = require('../utils/jwt');

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Unauthorized: missing Bearer token', 401));
  }

  try {
    const decoded = verifyAuthToken(token);
    req.user = decoded;
    return next();
  } catch (error) {
    return next(new AppError('Unauthorized: invalid or expired token', 401));
  }
}

function requireRole(...roles) {
  return function checkRole(req, res, next) {
    if (!req.user) {
      return next(new AppError('Unauthorized', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Forbidden: insufficient role', 403));
    }

    return next();
  };
}

module.exports = {
  requireAuth,
  requireRole
};
