const express = require('express');
const logController = require('../controllers/log.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

const router = express.Router();

// Rutas protegidas (Requieren autenticación)
router.use(verifyToken);

/**
 * @swagger
 * tags:
 *   name: Logs
 *   description: System logs management
 */

/**
 * @swagger
 * /logs:
 *   get:
 *     summary: Retrieve list of available log files
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of log files retrieved successfully
 */
router.get('/', logController.getLogFiles);

/**
 * @swagger
 * /logs/{filename}:
 *   get:
 *     summary: Read content and records of a specific log file
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: The name of the log file to read
 *     responses:
 *       200:
 *         description: Content retrieved successfully
 *       400:
 *         description: Invalid log filename
 *       404:
 *         description: Log file not found
 */
router.get('/:filename', logController.getLogContent);

module.exports = router;
