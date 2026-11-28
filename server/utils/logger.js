const winston = require('winston');
const path    = require('path');
const fs      = require('fs');
const env     = require('../config/env');

// ISS-021: Use absolute path for log directory to avoid cwd dependencies
const LOG_DIR = process.env.LOG_DIR || path.resolve(__dirname, '../../logs');
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const logger = winston.createLogger({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    env.NODE_ENV === 'production'
      ? winston.format.json()
      : winston.format.combine(
          winston.format.colorize(),
          // ISS-021: Include structured metadata (url, method, error, etc.) in dev printf
          winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
            const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
            return stack
              ? `${timestamp} ${level}: ${message}${metaStr}\n${stack}`
              : `${timestamp} ${level}: ${message}${metaStr}`;
          })
        )
  ),
  transports: [
    new winston.transports.Console(),
    ...(env.NODE_ENV === 'production'
      ? [
          // ISS-092 / ISS-021: Enable file size rotation (10MB) and file retention (10 archives)
          new winston.transports.File({
            filename: path.join(LOG_DIR, 'error.log'),
            level: 'error',
            maxsize: 10 * 1024 * 1024,
            maxFiles: 10,
            tailable: true,
          }),
          new winston.transports.File({
            filename: path.join(LOG_DIR, 'combined.log'),
            maxsize: 10 * 1024 * 1024,
            maxFiles: 10,
            tailable: true,
          }),
        ]
      : []),
  ],
});

module.exports = logger;
