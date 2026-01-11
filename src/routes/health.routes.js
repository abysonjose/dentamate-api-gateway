// ============================================
// Health Check Routes
// ============================================

const express = require('express');
const router = express.Router();
const config = require('../config/config');
const logger = require('../utils/logger');

/**
 * GET /health
 * Health check endpoint
 */
router.get('/', (req, res) => {
  const healthCheck = {
    success: true,
    service: config.serviceName,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
    version: '1.0.0',
  };

  logger.debug('Health check requested');
  res.status(200).json(healthCheck);
});

/**
 * GET /health/detailed
 * Detailed health check with service status
 */
router.get('/detailed', async (req, res) => {
  const services = {};

  // Check each microservice (simplified - just return configured URLs)
  Object.keys(config.services).forEach((key) => {
    services[key] = {
      url: config.services[key],
      status: 'configured',
    };
  });

  const healthCheck = {
    success: true,
    service: config.serviceName,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
    version: '1.0.0',
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      unit: 'MB',
    },
    services,
  };

  res.status(200).json(healthCheck);
});

/**
 * GET /health/ready
 * Readiness probe for Kubernetes/Render
 */
router.get('/ready', (req, res) => {
  // Check if service is ready to accept traffic
  res.status(200).json({
    success: true,
    ready: true,
  });
});

/**
 * GET /health/live
 * Liveness probe for Kubernetes/Render
 */
router.get('/live', (req, res) => {
  // Check if service is alive
  res.status(200).json({
    success: true,
    alive: true,
  });
});

module.exports = router;
