const { errorResponse } = require('../utils/response');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // Guardamos el log del error
  logger.error(`[${req.method}] ${req.originalUrl} >> ${err.message}`, { 
    stack: err.stack,
    body: req.body,
    params: req.params,
    query: req.query
  });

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
