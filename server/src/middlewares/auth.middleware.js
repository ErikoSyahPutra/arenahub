const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'Access denied. No token provided.', 401);
  }

  try {
    const token = authHeader.split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    return errorResponse(res, 'Invalid or expired token.', 401);
  }
};

const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return errorResponse(res, 'Access denied. Not authenticated.', 401);
    if (!roles.includes(req.user.role)) {
      return errorResponse(res, `Access denied. Required role: ${roles.join(', ')}`, 403);
    }
    return next();
  };
};

module.exports = { verifyToken, checkRole };
