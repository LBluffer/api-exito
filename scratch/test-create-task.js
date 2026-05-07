require('dotenv').config();
const { pool, disconnectDB } = require('./src/config/database');
const taskService = require('./src/services/task.service');
const authService = require('./src/services/auth.service');

const runTest = async () => {
  try {
    console.log('1. Registering test user...');
    let user;
    try {
      user = await authService.register({
        email: 'test_task@example.com',
        password: 'password123',
        name: 'Task Tester'
      });
      console.log('User registered:', user.id);
    } catch (err) {
      if (err.message === 'Email already in use') {
        const [users] = await pool.query('SELECT * FROM User WHERE email = ?', ['test_task@example.com']);
        user = users[0];
        console.log('User already exists:', user.id);
      } else {
        throw err;
      }
    }

    console.log('2. Creating a task...');
    const task = await taskService.createTask(user.id, {
      title: 'Test Task',
      description: 'This is a test task',
      complexity: 'LOW',
      dueDate: '2026-05-15T09:00:00Z'
    });

    console.log('Task created successfully:', task);

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await disconnectDB();
  }
};

runTest();
