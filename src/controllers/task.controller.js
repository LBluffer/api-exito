const taskService = require('../services/task.service');
const { successResponse, errorResponse } = require('../utils/response');

const getTasks = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const tasks = await taskService.getTasks(userId);
    return successResponse(res, tasks, 'Tasks retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    const task = await taskService.getTaskById(id, userId);
    return successResponse(res, task, 'Task retrieved successfully');
  } catch (error) {
    if (error.message === 'Task not found') {
      return errorResponse(res, error.message, 404);
    }
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const task = await taskService.createTask(userId, req.body);
    return successResponse(res, task, 'Task created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    const task = await taskService.updateTask(id, userId, req.body);
    return successResponse(res, task, 'Task updated successfully');
  } catch (error) {
    if (error.message === 'Task not found') {
      return errorResponse(res, error.message, 404);
    }
    next(error);
  }
};

const completeTask = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    const task = await taskService.completeTask(id, userId);
    return successResponse(res, task, 'Task completed successfully');
  } catch (error) {
    if (error.message === 'Task not found') {
      return errorResponse(res, error.message, 404);
    }
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  completeTask
};
