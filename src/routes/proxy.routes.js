// ============================================
// Proxy Routes Configuration
// ============================================

const { createProxyMiddleware } = require('http-proxy-middleware');
const config = require('../config/config');
const logger = require('../utils/logger');
const { verifyToken, optionalAuth } = require('../middleware/auth.middleware');

/**
 * Proxy configuration factory
 */
const createProxy = (target, options = {}) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    timeout: config.requestTimeout,
    onProxyReq: (proxyReq, req) => {
      // Forward user information from JWT
      if (req.userId) {
        proxyReq.setHeader('X-User-Id', req.userId);
      }
      if (req.clinicId) {
        proxyReq.setHeader('X-Clinic-Id', req.clinicId);
      }
      if (req.role) {
        proxyReq.setHeader('X-User-Role', req.role);
      }

      logger.debug('Proxying request', {
        path: req.path,
        target,
        userId: req.userId,
      });
    },
    onProxyRes: (proxyRes, req) => {
      logger.debug('Proxy response received', {
        path: req.path,
        statusCode: proxyRes.statusCode,
      });
    },
    onError: (err, req, res) => {
      logger.error('Proxy error', {
        error: err.message,
        path: req.path,
        target,
      });

      res.status(502).json({
        success: false,
        message: 'Service temporarily unavailable',
        service: target,
      });
    },
    ...options,
  });
};

/**
 * Setup all proxy routes
 */
const setupProxyRoutes = (app) => {
  // ==========================================
  // Authentication Service Routes
  // ==========================================
  app.use(
    '/api/auth',
    createProxy(config.services.auth, {
      pathRewrite: { '^/api/auth': '/auth' },
    })
  );

  // ==========================================
  // Clinic Core Service Routes (Protected)
  // ==========================================
  app.use(
    '/api/clinics',
    verifyToken,
    createProxy(config.services.clinic, {
      pathRewrite: { '^/api/clinics': '/clinics' },
    })
  );

  app.use(
    '/api/branches',
    verifyToken,
    createProxy(config.services.clinic, {
      pathRewrite: { '^/api/branches': '/branches' },
    })
  );

  app.use(
    '/api/staff',
    verifyToken,
    createProxy(config.services.clinic, {
      pathRewrite: { '^/api/staff': '/staff' },
    })
  );

  // ==========================================
  // Appointment Service Routes (Protected)
  // ==========================================
  app.use(
    '/api/appointments',
    verifyToken,
    createProxy(config.services.appointment, {
      pathRewrite: { '^/api/appointments': '/appointments' },
    })
  );

  app.use(
    '/api/queue',
    verifyToken,
    createProxy(config.services.appointment, {
      pathRewrite: { '^/api/queue': '/queue' },
    })
  );

  // ==========================================
  // Notification Service Routes (Protected)
  // ==========================================
  app.use(
    '/api/notifications',
    verifyToken,
    createProxy(config.services.notification, {
      pathRewrite: { '^/api/notifications': '/notifications' },
    })
  );

  // ==========================================
  // Billing Service Routes (Protected)
  // ==========================================
  app.use(
    '/api/billing',
    verifyToken,
    createProxy(config.services.billing, {
      pathRewrite: { '^/api/billing': '/billing' },
    })
  );

  app.use(
    '/api/invoices',
    verifyToken,
    createProxy(config.services.billing, {
      pathRewrite: { '^/api/invoices': '/invoices' },
    })
  );

  app.use(
    '/api/payments',
    verifyToken,
    createProxy(config.services.billing, {
      pathRewrite: { '^/api/payments': '/payments' },
    })
  );

  // ==========================================
  // Medical Records Service Routes (Protected)
  // ==========================================
  app.use(
    '/api/records',
    verifyToken,
    createProxy(config.services.records, {
      pathRewrite: { '^/api/records': '/records' },
    })
  );

  app.use(
    '/api/prescriptions',
    verifyToken,
    createProxy(config.services.records, {
      pathRewrite: { '^/api/prescriptions': '/prescriptions' },
    })
  );

  // ==========================================
  // AI OCR Chatbot Service Routes (Public)
  // ==========================================
  app.use(
    '/api/ai/ocr',
    optionalAuth,
    createProxy(config.services.aiOcr, {
      pathRewrite: { '^/api/ai/ocr': '/ocr' },
    })
  );

  app.use(
    '/api/ai/chatbot',
    optionalAuth,
    createProxy(config.services.aiOcr, {
      pathRewrite: { '^/api/ai/chatbot': '/chatbot' },
    })
  );

  // ==========================================
  // AI Diagnosis Service Routes (Protected)
  // ==========================================
  app.use(
    '/api/ai/diagnosis',
    verifyToken,
    createProxy(config.services.aiDiagnosis, {
      pathRewrite: { '^/api/ai/diagnosis': '/diagnosis' },
    })
  );

  // ==========================================
  // Collaboration Service Routes (Protected)
  // ==========================================
  app.use(
    '/api/collaboration',
    verifyToken,
    createProxy(config.services.collaboration, {
      pathRewrite: { '^/api/collaboration': '/collaboration' },
    })
  );

  // ==========================================
  // Analytics Service Routes (Protected)
  // ==========================================
  app.use(
    '/api/analytics',
    verifyToken,
    createProxy(config.services.analytics, {
      pathRewrite: { '^/api/analytics': '/analytics' },
    })
  );

  logger.info('✅ All proxy routes configured');
};

module.exports = { setupProxyRoutes };
