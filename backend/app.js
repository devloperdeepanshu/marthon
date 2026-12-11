const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { sanitizeInput } = require('./middleware/sanitize');
const { apiLimiter } = require('./middleware/rateLimiters');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const participantRoutes = require('./routes/participantRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.set('trust proxy', 1);

const normalizeOrigin = (url = '') => url.trim().replace(/\/+$/, '');

const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const defaultAllowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'https://weserveas-onehopesforall.onrender.com',
  'https://marthon-server.onrender.com'
];

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...envOrigins]));

const isOriginAllowed = (origin, req) => {
  if (!origin) return true;
  const cleanOrigin = normalizeOrigin(origin);

  if (allowedOrigins.includes('*') || allowedOrigins.includes(cleanOrigin)) {
    return true;
  }

  // Allow same-origin requests matching Host or X-Forwarded-Host (behind proxies like Render/Nginx)
  const host = req.header('X-Forwarded-Host') || req.header('Host');
  if (host) {
    const cleanHost = host.split(',')[0].trim();
    if (cleanOrigin === `http://${cleanHost}` || cleanOrigin === `https://${cleanHost}`) {
      return true;
    }
  }

  // Allow LAN testing (e.g., Android/tablet on same Wi-Fi) outside strict custom-domain prod
  if (
    process.env.NODE_ENV !== 'production' &&
    /^https?:\/\/(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)[\d.]+(:\d+)?$/.test(cleanOrigin)
  ) {
    return true;
  }

  return false;
};

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: ["'self'", ...allowedOrigins.filter((o) => o !== '*')]
      }
    }
  })
);

const corsOptionsDelegate = (req, callback) => {
  const origin = req.header('Origin');
  if (isOriginAllowed(origin, req)) {
    callback(null, {
      origin: origin || true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    });
  } else {
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`[CORS blocked]: Origin ${origin} is not in CLIENT_URL`);
    }
    callback(null, { origin: false });
  }
};

app.options('*', cors(corsOptionsDelegate));
app.use(cors(corsOptionsDelegate));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitizeInput);
app.use('/api', apiLimiter);

// Serve uploaded event poster and banner images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/event', eventRoutes);
app.use('/api/participants', participantRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);

// Ensure unknown /api routes always return JSON 404 even when serving SPA
app.use('/api', notFoundHandler);

const frontendBuildPath = path.join(__dirname, '..', 'frontend', 'build');
const shouldServeFrontend =
  (process.env.NODE_ENV === 'production' || process.env.SERVE_FRONTEND === 'true') &&
  fs.existsSync(frontendBuildPath);

if (shouldServeFrontend) {
  app.use(
    express.static(frontendBuildPath, {
      maxAge: '7d',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      }
    })
  );

  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
} else {
  app.use(notFoundHandler);
}

app.use(errorHandler);

module.exports = app;
