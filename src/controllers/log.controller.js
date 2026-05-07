const fs = require('fs');
const path = require('path');
const { successResponse, errorResponse } = require('../utils/response');

const logsDir = path.join(__dirname, '../../logs');

const getLogFiles = async (req, res, next) => {
  try {
    if (!fs.existsSync(logsDir)) {
      return successResponse(res, [], 'No logs available');
    }
    const files = fs.readdirSync(logsDir).filter(file => file.endsWith('.log'));
    return successResponse(res, files, 'Log files retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getLogContent = async (req, res, next) => {
  try {
    const { filename } = req.params;
    
    // Prevent directory traversal attacks
    if (!filename.match(/^[a-zA-Z0-9-]+\.log$/)) {
      return errorResponse(res, 'Invalid log filename', 400);
    }

    const filePath = path.join(logsDir, filename);

    if (!fs.existsSync(filePath)) {
      return errorResponse(res, 'Log file not found', 404);
    }

    const content = fs.readFileSync(filePath, 'utf8');
    
    // Parse JSON lines
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const records = lines.map(line => {
      try {
        return JSON.parse(line);
      } catch (e) {
        return { message: line };
      }
    });

    return successResponse(res, records, 'Log content retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLogFiles,
  getLogContent
};
