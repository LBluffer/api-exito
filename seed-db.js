require('dotenv').config();
const { pool, disconnectDB } = require('./src/config/database');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const seedDB = async () => {
  try {
    console.log('🌱 Iniciando carga de datos de prueba...');

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // 1. Limpiar datos existentes (Opcional, pero util para no duplicar en pruebas)
      // Tareas, Cuentas y Usuarios tienen ON DELETE CASCADE, así que borrar usuarios limpia todo.
      await connection.query('DELETE FROM User WHERE email = ?', ['test@example.com']);

      // 2. Crear Usuario de Prueba
      const userId = crypto.randomUUID();
      const hashedPassword = await bcrypt.hash('123456', 12);
      const now = new Date();

      await connection.query(
        'INSERT INTO User (id, email, password, name, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userId, 'test@example.com', hashedPassword, 'Usuario de Prueba', 'USER', now, now]
      );
      console.log('✅ Usuario de prueba creado: test@example.com / 123456');

      // 3. Crear Cuenta Personal para el usuario
      const accountId = crypto.randomUUID();
      await connection.query(
        'INSERT INTO Account (id, userId, name, type, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [accountId, userId, 'Cuenta Personal', 'PERSONAL', 'ACTIVE', now, now]
      );
      console.log('✅ Cuenta Personal creada para el usuario');

      // 4. Crear Tareas (Tasks)
      const tasks = [
        { title: 'Reunión con el equipo de diseño', status: 'PENDING', offsetDays: 1, complexity: 'MEDIUM' },
        { title: 'Completar reporte de ventas Q3', status: 'IN_PROGRESS', offsetDays: 2, complexity: 'HIGH' },
        { title: 'Enviar correo a proveedores', status: 'PENDING', offsetDays: 3, complexity: 'LOW' },
        { title: 'Revisar PRs del frontend', status: 'PENDING', offsetDays: 4, complexity: 'HIGH' },
        { title: 'Actualizar dependencias del proyecto', status: 'PENDING', offsetDays: 5, complexity: 'MEDIUM' },
        { title: 'Planificar el sprint de la siguiente semana', status: 'PENDING', offsetDays: 6, complexity: 'HIGH' },
        { title: 'Configurar servidor de base de datos', status: 'COMPLETED', offsetDays: -2, complexity: 'HIGH' },
        { title: 'Crear repositorio de backend', status: 'COMPLETED', offsetDays: -3, complexity: 'MEDIUM' },
        { title: 'Definir colores y logo de la app', status: 'COMPLETED', offsetDays: -5, complexity: 'LOW' }
      ];

      for (const task of tasks) {
        const taskId = crypto.randomUUID();
        const dueDate = new Date();
        dueDate.setDate(now.getDate() + task.offsetDays);
        
        const completedAt = task.status === 'COMPLETED' ? now : null;

        await connection.query(
          `INSERT INTO Task (id, accountId, userId, title, description, complexity, status, dueDate, completedAt, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [taskId, accountId, userId, task.title, 'Descripción de prueba automática', task.complexity, task.status, dueDate, completedAt, now, now]
        );
      }
      console.log(`✅ ${tasks.length} tareas de prueba creadas exitosamente.`);

      await connection.commit();
      console.log('🎉 ¡Base de datos poblada exitosamente con datos de prueba!');
    } catch (error) {
      await connection.rollback();
      console.error('❌ Error en la transacción, haciendo rollback:', error);
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('❌ Error ejecutando el seed:', error);
  } finally {
    await disconnectDB();
  }
};

seedDB();
