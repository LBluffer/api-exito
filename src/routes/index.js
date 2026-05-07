const express = require('express');
const authRoutes = require('./auth.routes');
const dashboardRoutes = require('./dashboard.routes');
// const userRoutes = require('./user.routes');
// const accountRoutes = require('./account.routes');
const taskRoutes = require('./task.routes');
const logRoutes = require('./log.routes');
// const progressRoutes = require('./progress.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
// router.use('/users', userRoutes);
// router.use('/accounts', accountRoutes);
router.use('/tasks', taskRoutes);
router.use('/logs', logRoutes);
// router.use('/progress', progressRoutes);

module.exports = router;
