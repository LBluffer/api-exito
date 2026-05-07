const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { pool } = require('../config/database');
const { jwtSecret, jwtExpiresIn, jwtRefreshSecret, jwtRefreshExpiresIn } = require('../config/jwt');

const register = async (userData) => {
  const { email, password, name } = userData;

  const [existingUsers] = await pool.query('SELECT * FROM User WHERE email = ?', [email]);
  if (existingUsers.length > 0) {
    throw new Error('Email already in use');
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const id = crypto.randomUUID();
  const role = 'USER';
  const now = new Date();

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    await connection.query(
      'INSERT INTO User (id, email, password, name, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, email, hashedPassword, name, role, now, now]
    );

    const accountId = crypto.randomUUID();
    await connection.query(
      'INSERT INTO Account (id, userId, name, type, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [accountId, id, 'Cuenta Personal', 'PERSONAL', 'ACTIVE', now, now]
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  const userWithoutPassword = { id, email, name, role, createdAt: now, updatedAt: now };
  return userWithoutPassword;
};

const login = async (email, password) => {
  const [users] = await pool.query('SELECT * FROM User WHERE email = ?', [email]);
  if (users.length === 0) {
    throw new Error('Invalid credentials');
  }

  const user = users[0];

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Invalid credentials');
  }

  const payload = { userId: user.id, role: user.role };

  const accessToken = jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
  const refreshToken = jwt.sign(payload, jwtRefreshSecret, { expiresIn: jwtRefreshExpiresIn });

  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken
  };
};

const recoverPassword = async (email) => {
  const [users] = await pool.query('SELECT * FROM User WHERE email = ?', [email]);
  if (users.length === 0) {
    throw new Error('User not found');
  }

  // Generamos un token/PIN simple de 4 dígitos para mantenerlo "simple"
  const resetToken = Math.floor(1000 + Math.random() * 9000).toString();

  await pool.query('UPDATE User SET resetToken = ? WHERE email = ?', [resetToken, email]);

  // Retornamos el token simulando que se envía (forma simple mas que segura)
  return { resetToken };
};

const resetPassword = async (email, token, newPassword) => {
  const [users] = await pool.query('SELECT * FROM User WHERE email = ? AND resetToken = ?', [email, token]);
  if (users.length === 0) {
    throw new Error('Invalid token or email');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await pool.query('UPDATE User SET password = ?, resetToken = NULL WHERE email = ?', [hashedPassword, email]);

  return true;
};

module.exports = {
  register,
  login,
  recoverPassword,
  resetPassword
};
