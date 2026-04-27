const { pool } = require('../config/database');

const getDashboardSummary = async (userId) => {
  // 1. Pending tasks count (not COMPLETED)
  const pendingQuery = pool.query(
    'SELECT COUNT(*) as count FROM Task WHERE userId = ? AND status != ?',
    [userId, 'COMPLETED']
  );

  // 2. Completed tasks count
  const completedQuery = pool.query(
    'SELECT COUNT(*) as count FROM Task WHERE userId = ? AND status = ?',
    [userId, 'COMPLETED']
  );

  // 3. Next 5 upcoming tasks (not COMPLETED, ordered by dueDate ascending)
  const upcomingQuery = pool.query(
    'SELECT * FROM Task WHERE userId = ? AND status != ? AND dueDate IS NOT NULL ORDER BY dueDate ASC LIMIT 5',
    [userId, 'COMPLETED']
  );

  // Execute queries in parallel
  const [
    [pendingResult],
    [completedResult],
    [upcomingResult]
  ] = await Promise.all([pendingQuery, completedQuery, upcomingQuery]);

  return {
    pendingCount: pendingResult[0].count,
    completedCount: completedResult[0].count,
    upcomingTasks: upcomingResult
  };
};

module.exports = {
  getDashboardSummary
};
