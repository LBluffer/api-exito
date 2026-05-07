const authService = require('../services/auth.service');
const { successResponse, errorResponse } = require('../utils/response');

const register = async (req, res, next) => {
  try {
    const user = await authService.register(req.body);
    return successResponse(res, user, 'User registered successfully', 201);
  } catch (error) {
    if (error.message === 'Email already in use') {
      return errorResponse(res, error.message, 400);
    }
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return successResponse(res, result, 'Login successful');
  } catch (error) {
    if (error.message === 'Invalid credentials') {
      return errorResponse(res, error.message, 401);
    }
    next(error);
  }
};

const recoverPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const result = await authService.recoverPassword(email);
    // Forma simple: devolvemos el token al cliente en lugar de enviarlo por email
    return successResponse(res, result, 'Recovery token generated successfully');
  } catch (error) {
    if (error.message === 'User not found') {
      return errorResponse(res, error.message, 404);
    }
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, token, newPassword } = req.body;
    await authService.resetPassword(email, token, newPassword);
    return successResponse(res, null, 'Password reset successfully');
  } catch (error) {
    if (error.message === 'Invalid token or email') {
      return errorResponse(res, error.message, 400);
    }
    next(error);
  }
};

module.exports = {
  register,
  login,
  recoverPassword,
  resetPassword
};
