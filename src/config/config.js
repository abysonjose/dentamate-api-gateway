// ============================================
// Configuration Management
// ============================================
// Centralized configuration for API Gateway
// ============================================

require('dotenv').config();

const config = {
  // Application
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,
  serviceName: process.env.SERVICE_NAME || 'dentamate-api-gateway',
  logLevel: process.env.LOG_LEVEL || 'info',

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    expiry: process.env.JWT_EXPIRY || '24h',
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
    credentials: process.env.CORS_CREDENTIALS === 'true',
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },

  // Microservices URLs
  services: {
    auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    clinic: process.env.CLINIC_SERVICE_URL || 'http://localhost:3002',
    appointment: process.env.APPOINTMENT_SERVICE_URL || 'http://localhost:3003',
    notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004',
    billing: process.env.BILLING_SERVICE_URL || 'http://localhost:3005',
    records: process.env.RECORDS_SERVICE_URL || 'http://localhost:3006',
    aiOcr: process.env.AI_OCR_SERVICE_URL || 'http://localhost:3007',
    aiDiagnosis: process.env.AI_DIAGNOSIS_SERVICE_URL || 'http://localhost:3008',
    collaboration: process.env.COLLABORATION_SERVICE_URL || 'http://localhost:3009',
    analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3010',
  },

  // Request Timeout
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT, 10) || 30000,

  // Health Check
  healthCheckEnabled: process.env.HEALTH_CHECK_ENABLED !== 'false',
};

// Validate critical configuration
if (config.env === 'production' && config.jwt.secret === 'dev-secret-change-in-production') {
  console.error('❌ FATAL: JWT_SECRET must be set in production!');
  process.exit(1);
}

module.exports = config;
