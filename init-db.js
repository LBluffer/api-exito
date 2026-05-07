require('dotenv').config();
const { pool, disconnectDB } = require('./src/config/database');

const createTables = async () => {
  try {
    console.log('Iniciando creación de tablas...');

    // 1. Tabla User
    await pool.query(`
      CREATE TABLE IF NOT EXISTS User (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'USER',
        resetToken VARCHAR(255) NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tabla User creada (o ya existía)');

    // 2. Tabla Account
    await pool.query(`
      CREATE TABLE IF NOT EXISTS Account (
        id VARCHAR(36) PRIMARY KEY,
        userId VARCHAR(36) NOT NULL,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100) NOT NULL,
        status VARCHAR(50) DEFAULT 'ACTIVE',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Tabla Account creada (o ya existía)');

    // 3. Tabla Task
    await pool.query(`
      CREATE TABLE IF NOT EXISTS Task (
        id VARCHAR(36) PRIMARY KEY,
        accountId VARCHAR(36) NOT NULL,
        userId VARCHAR(36) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        complexity VARCHAR(50) DEFAULT 'MEDIUM',
        status VARCHAR(50) DEFAULT 'PENDING',
        dueDate DATETIME NULL,
        startDate DATETIME NULL,
        completedAt DATETIME NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (accountId) REFERENCES Account(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Tabla Task creada (o ya existía)');

    // 4. Tabla Progress
    await pool.query(`
      CREATE TABLE IF NOT EXISTS Progress (
        id VARCHAR(36) PRIMARY KEY,
        taskId VARCHAR(36) NOT NULL,
        userId VARCHAR(36) NOT NULL,
        percentage INT DEFAULT 0,
        note TEXT,
        recordedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (taskId) REFERENCES Task(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Tabla Progress creada (o ya existía)');

    console.log('🎉 ¡Todas las tablas fueron creadas exitosamente!');
  } catch (error) {
    console.error('❌ Error creando las tablas:', error);
  } finally {
    await disconnectDB();
  }
};

createTables();
