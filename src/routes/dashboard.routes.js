const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

const router = express.Router();

// All dashboard routes require authentication
router.use(verifyToken);

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard and statistics endpoints
 */

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     summary: Get dashboard summary statistics
 *     description: Returns the count of pending tasks, completed tasks, and the next 5 upcoming tasks.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Dashboard summary retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     pendingCount:
 *                       type: integer
 *                       example: 12
 *                     completedCount:
 *                       type: integer
 *                       example: 5
 *                     upcomingTasks:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           title:
 *                             type: string
 *                           dueDate:
 *                             type: string
 *                             format: date-time
 */
router.get('/summary', dashboardController.getSummary);

module.exports = router;
