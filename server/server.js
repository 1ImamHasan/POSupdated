// ISS-015: Opt-in DNS override instead of unconditional hardcoded Google DNS
if (process.env.USE_GOOGLE_DNS === 'true') {
  const dns = require('dns');
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}

const express      = require('express');
const cors         = require('cors');
const helmet       = require('helmet');
const rateLimit    = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const morgan       = require('morgan');
const dotenv       = require('dotenv');
const mongoose     = require('mongoose');
const path         = require('path');

dotenv.config();

const connectDB          = require('./config/db');
const env                = require('./config/env');
const logger             = require('./utils/logger');
const { authMiddleware } = require('./features/auth/middleware/authMiddleware');

const authRoutes     = require('./features/auth/routes/authRoutes');
const profileRoutes  = require('./features/auth/routes/profileRoutes');
const productRoutes  = require('./features/products/routes/productRoutes');
const saleRoutes     = require('./features/sales/routes/saleRoutes');
const dueRoutes      = require('./features/sales/routes/dueRoutes');
const statsRoutes    = require('./features/sales/routes/statsRoutes');
const dashboardRoutes = require('./features/dashboard/routes/dashboardRoutes');
const invoiceRoutes  = require('./features/sales/routes/invoiceRoutes');
const expenseRoutes  = require('./features/expenses/routes/expenseRoutes');
const customerRoutes = require('./features/customers/routes/customerRoutes');
const settingRoutes  = require('./features/settings/routes/settingRoutes');
const logoRoutes     = require('./features/logo/routes/logoRoutes');
const searchRoutes   = require('./features/search/routes/searchRoutes');
const purchaseRoutes  = require('./features/purchases/routes/purchaseRoutes');
const returnRoutes    = require('./features/returns/routes/returnRoutes');
const supplierRoutes  = require('./features/suppliers/routes/supplierRoutes');

connectDB();

const app = express();

// -- Security headers ------------------------------------------------------
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      'img-src': ["'self'", 'data:', 'blob:', '*'],
    },
  },
}));

// ISS-054: Response compression with safe optional fallback
let compression;
try {
  compression = require('compression');
} catch (_) {
  // Compression optional if package not yet installed in offline test environments
}
if (compression) {
  app.use(compression());
}

// ISS-092: Stream Morgan HTTP access logs into Winston in production
if (env.NODE_ENV === 'production') {
  app.use(morgan('combined', {
    stream: {
      write: (msg) => logger.info(msg.trim()),
    },
  }));
} else {
  app.use(morgan('dev'));
}

// -- CORS ------------------------------------------------------------------
const rawOrigins     = process.env.ALLOWED_ORIGINS || 'http://localhost:5173';
const allowedOrigins = rawOrigins.split(',').map(o => o.trim()).filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

// -- Body + Cookie parsing -------------------------------------------------
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// ISS-007: Configure trust proxy for correct client IP detection behind reverse proxies
const trustProxyVal = process.env.TRUST_PROXY !== undefined
  ? (!isNaN(Number(process.env.TRUST_PROXY)) ? Number(process.env.TRUST_PROXY) : (process.env.TRUST_PROXY === 'true' ? true : (process.env.TRUST_PROXY === 'false' ? false : process.env.TRUST_PROXY)))
  : 1;
app.set('trust proxy', trustProxyVal);

// -- Rate limiters ---------------------------------------------------------
// Global limiter: 1000 req / 15 min per IP to prevent throttling active POS operations
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 1000,
  standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

// Auth limiters: dedicated limiters for login and refresh endpoints
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 20,
  standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many login attempts. Please wait 15 minutes.' },
});

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 30,
  standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many token refresh attempts, please try again later.' },
});

const authLimiter = loginLimiter;

// Mutation limiter: 300 req / 15 min
const mutationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 300,
  standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many requests. Please slow down.' },
});

app.use('/api', globalLimiter);
app.use('/api/auth/login',   loginLimiter);
app.use('/api/auth/refresh', refreshLimiter);
app.use('/api/sales', (req, res, next) => {
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    return mutationLimiter(req, res, next);
  }
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// -- Routes ----------------------------------------------------------------
app.use('/api/auth',      authRoutes);
app.use('/api/profile',   authMiddleware, profileRoutes);
app.use('/api/products',  authMiddleware, productRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);

// ISS-003: Authenticate /api/sales once instead of running authMiddleware on each router mount
app.use('/api/sales', authMiddleware);
app.use('/api/sales', statsRoutes);
app.use('/api/sales', dueRoutes);
app.use('/api/sales', invoiceRoutes);
app.use('/api/sales', saleRoutes);

app.use('/api/expenses', authMiddleware, expenseRoutes);
app.use('/api/customers',authMiddleware, customerRoutes);
app.use('/api/settings', authMiddleware, settingRoutes);
app.use('/api/logo',     authMiddleware, logoRoutes);
app.use('/api/search',   authMiddleware, searchRoutes);

// ISS-014: Referer & exact origin check middleware for uploaded static assets
// ISS-054: Explicit Cache-Control headers for public static assets
// ISS-017: Clean imports using top-level express and path instances
app.use('/uploads', (req, res, next) => {
  const referer = req.headers.referer || req.headers.origin;
  if (referer) {
    try {
      const parsedOrigin = new URL(referer).origin;
      if (!allowedOrigins.includes(parsedOrigin)) {
        return res.status(403).json({ message: 'Forbidden' });
      }
    } catch {
      return res.status(403).json({ message: 'Forbidden' });
    }
  }
  next();
}, express.static(path.join(__dirname, 'features/logo/uploads'), {
  dotfiles: 'ignore',
  index: false,
  maxAge: '1d',
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
  },
}));
app.use('/api/purchases', authMiddleware, purchaseRoutes);
app.use('/api/returns',   authMiddleware, returnRoutes);
app.use('/api/suppliers', authMiddleware, supplierRoutes);

// -- 404 handler -----------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// -- Global error handler --------------------------------------------------
app.use((err, req, res, next) => {
  const status = err.name === 'MulterError'
    ? (err.code === 'LIMIT_FILE_SIZE' ? 413 : 400)
    : (err.status || err.statusCode || 500);
  logger.error({
    message: err.message,
    stack:   err.stack,
    url:     req.originalUrl,
    method:  req.method,
    status,
  });

  const isProd = env.NODE_ENV === 'production';
  const responseMessage = status >= 500 && isProd
    ? 'Internal server error'
    : err.message || 'Internal server error';

  res.status(status).json({
    message: responseMessage,
  });
});

// -- Process safety --------------------------------------------------------
process.on('unhandledRejection', (reason) => {
  logger.error({
    message: 'Unhandled Rejection',
    error: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
});

process.on('uncaughtException', (err) => {
  logger.error({
    message: 'Uncaught Exception',
    error: err.message,
    stack: err.stack,
  });
  process.exit(1);
});

const PORT = process.env.PORT || 5000;

// ISS-017: Store server instance for graceful shutdown
let server = null;
if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, () =>
    logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV}]`)
  );
}

module.exports = app;

// ── Graceful shutdown (ISS-017) ──────────────────────────────────────────────
async function shutdown(signal) {
  logger.info(`${signal} received. Shutting down gracefully...`);
  if (server) {
    await new Promise(resolve => server.close(resolve));
    logger.info('HTTP server closed.');
  }
  await mongoose.connection.close();
  logger.info('MongoDB connection closed.');
  process.exit(0);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));
