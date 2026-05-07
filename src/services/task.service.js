const crypto = require('crypto');
const { pool } = require('../config/database');

const getUserPersonalAccount = async (userId) => {
  const [accounts] = await pool.query(
    'SELECT id FROM Account WHERE userId = ? AND type = ? LIMIT 1',
    [userId, 'PERSONAL']
  );
  if (accounts.length === 0) {
    throw new Error('User does not have a personal account setup.');
  }
  return accounts[0].id;
};

const getTasks = async (userId) => {
  const [tasks] = await pool.query(
    'SELECT * FROM Task WHERE userId = ? ORDER BY createdAt DESC',
    [userId]
  );
  return tasks;
};

const getTaskById = async (taskId, userId) => {
  const [tasks] = await pool.query(
    'SELECT * FROM Task WHERE id = ? AND userId = ?',
    [taskId, userId]
  );
  if (tasks.length === 0) {
    throw new Error('Task not found');
  }
  return tasks[0];
};

const createTask = async (userId, taskData) => {
  const accountId = await getUserPersonalAccount(userId);
  const id = crypto.randomUUID();
  const now = new Date();

  const { title, description = null, complexity = 'MEDIUM' } = taskData;
  const dueDate = taskData.dueDate ? new Date(taskData.dueDate) : null;

  await pool.query(
    `INSERT INTO Task (id, accountId, userId, title, description, complexity, status, dueDate, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, accountId, userId, title, description, complexity, 'PENDING', dueDate, now, now]
  );

  return getTaskById(id, userId);
};

const updateTask = async (taskId, userId, taskData) => {
  await getTaskById(taskId, userId); // Ensure it exists and belongs to user

  const { title, description, dueDate, complexity, status } = taskData;
  const now = new Date();

  const fieldsToUpdate = [];
  const values = [];

  if (title !== undefined) { fieldsToUpdate.push('title = ?'); values.push(title); }
  if (description !== undefined) { fieldsToUpdate.push('description = ?'); values.push(description); }
  if (dueDate !== undefined) { fieldsToUpdate.push('dueDate = ?'); values.push(dueDate ? new Date(dueDate) : null); }
  if (complexity !== undefined) { fieldsToUpdate.push('complexity = ?'); values.push(complexity); }
  if (status !== undefined) { fieldsToUpdate.push('status = ?'); values.push(status); }

  if (fieldsToUpdate.length === 0) {
    return getTaskById(taskId, userId);
  }

  fieldsToUpdate.push('updatedAt = ?');
  values.push(now);

  const query = `UPDATE Task SET ${fieldsToUpdate.join(', ')} WHERE id = ? AND userId = ?`;
  values.push(taskId, userId);

  await pool.query(query, values);

  return getTaskById(taskId, userId);
};

const completeTask = async (taskId, userId) => {
  await getTaskById(taskId, userId); // Ensure it exists
  const now = new Date();

  await pool.query(
    'UPDATE Task SET status = ?, completedAt = ?, updatedAt = ? WHERE id = ? AND userId = ?',
    ['COMPLETED', now, now, taskId, userId]
  );

  return getTaskById(taskId, userId);
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  completeTask
};
