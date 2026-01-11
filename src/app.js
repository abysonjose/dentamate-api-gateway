// ============================================
// Express Application Setup
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const config = require('./config/config');
const logger = require('./utils/logger');
const { generalLimiter } = require('./middleware/rateLimit.middleware');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler.middleware');
const healthRoutes = require('./routes/health.routes');
const { setupProxyRoutes } = require('./routes/proxy.routes');

// Create Express app
const app = express();

// ==========================================
// Security Middleware
// ==========================================
app.use(helmet({
  contentSecurityPolicy: false, // Disable for API
  crossOriginEmbedderPolicy: false,
}));

// ==========================================
// CORS Configuration
// ==========================================
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// ==========================================
// Body Parsing Middleware
// ==========================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==========================================
// Compression
// ==========================================
app.use(compression());

// ==========================================
// Request Logging
// ==========================================
if (config.env === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }));
}

// ==========================================
// Rate Limiting
// ==========================================
app.use(generalLimiter);

// ==========================================
// Request ID & Timestamp
// ==========================================
app.use((req, res, next) => {
  req.id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  req.timestamp = new Date().toISOString();
  res.setHeader('X-Request-Id', req.id);
  next();
});

// ==========================================
// Health Check Routes (No Auth Required)
// ==========================================
app.use('/health', healthRoutes);

// ==========================================
// Welcome Route
// ==========================================
app.get('/', (req, res) => {
  res.json({
    success: true,
    service: config.serviceName,
    version: '1.0.0',
    message: 'DentaMate API Gateway is running',
    timestamp: new Date().toISOString(),
    documentation: '/health/detailed',
  });
});

// ==========================================
// Setup Proxy Routes to Microservices
// ==========================================
setupProxyRoutes(app);

// ==========================================
// 404 Handler
// ==========================================
app.use(notFoundHandler);

// ==========================================
// Global Error Handler
// ==========================================
app.use(errorHandler);

module.exports = app;
