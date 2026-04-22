const { errorResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') {
      return errorResponse(res, 'Unique constraint failed', 400);
    }
  }

  // Handle generic JWT errors
  if (err.name === 'UnauthorizedError' || err.name === 'JsonWebTokenError') {
    return errorResponse(res, 'Invalid or expired token', 401);
  }

  return errorResponse(res, 'Internal Server Error', 500);
};

module.exports = { errorHandler };
