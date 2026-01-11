# 🌐 DentaMate API Gateway

> **Phase 1 - Service 1** - Central entry point for all DentaMate microservices

---

## 🎯 Overview

The API Gateway serves as the single entry point for all client requests to the DentaMate microservices ecosystem. It handles:

- ✅ **Request Routing** - Forwards requests to appropriate microservices
- ✅ **Authentication** - JWT token verification
- ✅ **Rate Limiting** - Prevents abuse and ensures fair usage
- ✅ **CORS** - Cross-origin resource sharing
- ✅ **Security** - Helmet.js security headers
- ✅ **Logging** - Winston-based structured logging
- ✅ **Health Checks** - Monitoring and readiness probes

---

## 📋 Features

### Core Functionality
- **Reverse Proxy** - Routes requests to 10+ microservices
- **JWT Authentication** - Verifies tokens and extracts user context
- **Role-Based Access Control** - Enforces permissions
- **Rate Limiting** - Multiple strategies (general, auth, public)
- **Request/Response Logging** - Full audit trail
- **Error Handling** - Centralized error management
- **Compression** - Gzip compression for responses

### Microservices Routing
| Route | Service | Auth Required |
|-------|---------|---------------|
| `/api/auth/*` | Auth Service | ❌ No |
| `/api/clinics/*` | Clinic Core | ✅ Yes |
| `/api/appointments/*` | Appointment | ✅ Yes |
| `/api/notifications/*` | Notification | ✅ Yes |
| `/api/billing/*` | Billing | ✅ Yes |
| `/api/records/*` | Medical Records | ✅ Yes |
| `/api/ai/ocr/*` | AI OCR | ⚠️ Optional |
| `/api/ai/diagnosis/*` | AI Diagnosis | ✅ Yes |
| `/api/collaboration/*` | Collaboration | ✅ Yes |
| `/api/analytics/*` | Analytics | ✅ Yes |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- npm 10+

### Installation

```bash
# Clone repository
git clone https://github.com/abysonjose/dentamate-api-gateway.git
cd dentamate-api-gateway

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env with your configuration
# At minimum, set JWT_SECRET
```

### Run Locally

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

### Access
- **API Gateway:** http://localhost:3000
- **Health Check:** http://localhost:3000/health
- **Detailed Health:** http://localhost:3000/health/detailed

---

## 🐳 Docker

### Build Image
```bash
docker build -t dentamate-api-gateway .
```

### Run Container
```bash
docker run -p 3000:3000 \
  -e JWT_SECRET=your-secret \
  -e AUTH_SERVICE_URL=http://auth-service:3001 \
  dentamate-api-gateway
```

---

## 🔧 Configuration

### Environment Variables

See `env.example` for all available options.

**Critical Variables:**
```bash
# Application
NODE_ENV=production
PORT=3000

# JWT (REQUIRED)
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long

# CORS
CORS_ORIGIN=https://your-frontend.com

# Microservices (Update with actual URLs)
AUTH_SERVICE_URL=https://dentamate-auth-user-service.onrender.com
CLINIC_SERVICE_URL=https://dentamate-clinic-core-service.onrender.com
# ... etc
```

---

## 📡 API Endpoints

### Health Checks

#### `GET /health`
Basic health check
```json
{
  "success": true,
  "service": "dentamate-api-gateway",
  "status": "healthy",
  "timestamp": "2026-01-11T13:00:00.000Z",
  "uptime": 3600
}
```

#### `GET /health/detailed`
Detailed health with service status
```json
{
  "success": true,
  "status": "healthy",
  "memory": {
    "used": 45,
    "total": 128,
    "unit": "MB"
  },
  "services": {
    "auth": { "url": "...", "status": "configured" }
  }
}
```

#### `GET /health/ready`
Kubernetes/Render readiness probe

#### `GET /health/live`
Kubernetes/Render liveness probe

### Proxy Routes

All routes are prefixed with `/api` and forwarded to respective services.

**Example:**
```bash
# Client request
GET /api/auth/login

# Forwarded to
GET http://auth-service:3001/auth/login
```

---

## 🔐 Authentication

### JWT Token Format

Include JWT token in Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Token Payload
```json
{
  "userId": "user-id",
  "clinicId": "clinic-id",
  "role": "doctor",
  "email": "user@example.com",
  "iat": 1234567890,
  "exp": 1234654290
}
```

### Headers Forwarded to Services
The gateway automatically forwards user context:
```
X-User-Id: user-id
X-Clinic-Id: clinic-id
X-User-Role: doctor
```

---

## ⚡ Rate Limiting

### General Routes
- **Window:** 15 minutes
- **Max Requests:** 100

### Authentication Routes
- **Window:** 15 minutes
- **Max Requests:** 5
- **Skip Successful:** Yes

### Public Routes
- **Window:** 15 minutes
- **Max Requests:** 200

---

## 🧪 Testing

```bash
# Run tests
npm test

# With coverage
npm test -- --coverage
```

---

## 📊 Logging

### Log Levels
- `error` - Errors and exceptions
- `warn` - Warnings
- `info` - General information
- `debug` - Detailed debugging (dev only)

### Log Format
```json
{
  "timestamp": "2026-01-11 13:00:00",
  "level": "info",
  "message": "Request completed",
  "service": "dentamate-api-gateway",
  "userId": "user-123",
  "path": "/api/clinics",
  "statusCode": 200
}
```

---

## 🚀 Deployment

### Render Deployment

1. **Create Web Service** in Render
2. **Runtime:** Docker
3. **Image URL:** `ghcr.io/abysonjose/dentamate-api-gateway:latest`
4. **Set Environment Variables** (see Configuration)
5. **Get Deploy Hook** from Settings
6. **Add to GitHub Secrets** as `RENDER_DEPLOY_HOOK`

### GitHub Actions

Push to `main` branch triggers automatic deployment:
```bash
git add .
git commit -m "Update API Gateway"
git push origin main
```

**Pipeline:**
1. ✅ Build Docker image
2. ✅ Push to GitHub Container Registry
3. ✅ Trigger Render deployment

---

## 🛠️ Development

### Project Structure
```
src/
├── config/
│   └── config.js          # Configuration management
├── middleware/
│   ├── auth.middleware.js # JWT verification
│   ├── rateLimit.middleware.js # Rate limiting
│   └── errorHandler.middleware.js # Error handling
├── routes/
│   ├── health.routes.js   # Health check endpoints
│   └── proxy.routes.js    # Microservice routing
├── utils/
│   └── logger.js          # Winston logger
├── app.js                 # Express app setup
└── index.js               # Entry point
```

### Adding New Service Route

1. **Add service URL to config:**
```javascript
// src/config/config.js
services: {
  newService: process.env.NEW_SERVICE_URL || 'http://localhost:3011',
}
```

2. **Add proxy route:**
```javascript
// src/routes/proxy.routes.js
app.use(
  '/api/new-service',
  verifyToken, // or optionalAuth
  createProxy(config.services.newService, {
    pathRewrite: { '^/api/new-service': '/new-service' },
  })
);
```

3. **Update environment file:**
```bash
# env.example
NEW_SERVICE_URL=http://localhost:3011
```

---

## 🔍 Troubleshooting

### Service Unavailable (502)
- Check if target microservice is running
- Verify service URL in environment variables
- Check network connectivity

### Authentication Failed (401)
- Verify JWT_SECRET matches auth service
- Check token expiration
- Ensure Authorization header is present

### Rate Limit Exceeded (429)
- Wait for rate limit window to reset
- Adjust rate limit configuration if needed

### CORS Errors
- Update CORS_ORIGIN to match frontend URL
- Ensure credentials are enabled if needed

---

## 📝 Scripts

```bash
npm start       # Start production server
npm run dev     # Start development server with nodemon
npm test        # Run tests
npm run lint    # Run ESLint
```

---

## 🔗 Related Services

- [Auth Service](https://github.com/abysonjose/dentamate-auth-user-service)
- [Clinic Core Service](https://github.com/abysonjose/dentamate-clinic-core-service)
- [Infrastructure Templates](https://github.com/abysonjose/dentamate-infra-devops)

---

## 📄 License

MIT

---

**Built with ❤️ for DentaMate**
