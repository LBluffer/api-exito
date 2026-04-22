require('dotenv').config();
const { pool, connectDB, disconnectDB } = require('./src/config/database');

const testConnection = async () => {
  try {
    console.log('Testing connection to database...');
    console.log(`Host: ${process.env.DB_HOST}`);
    console.log(`User: ${process.env.DB_USER}`);
    console.log(`Database: ${process.env.DB_NAME}`);

    // Test the pool by attempting to connect and run a simple query
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    console.log('Query result (SELECT 1 + 1):', rows[0].result);

    console.log('Database connection test successful! ✅');
  } catch (error) {
    console.error('Database connection test failed! ❌');
    console.error('Error details:');
    console.error(error);
  } finally {
    // Make sure to disconnect so the script doesn't hang
    await disconnectDB();
  }
};

testConnection();
