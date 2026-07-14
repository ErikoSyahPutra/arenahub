const { errorResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('Unhandled error:', err);

  if (err.code === 'P2002') {
    return errorResponse(res, 'Duplicate data detected.', 409, err.meta);
  }

  if (err.code === 'P2025') {
    return errorResponse(res, 'Record not found.', 404);
  }

  if (err.statusCode) {
    return errorResponse(res, err.message, err.statusCode);
  }

  return errorResponse(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    500
  );
};

module.exports = errorHandler;
