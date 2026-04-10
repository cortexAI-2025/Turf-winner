/**
 * OSHAR MAARIF - Express API Server
 * AI-powered horse racing decision engine for ZEturf
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const racesRouter = require('./routes/races');
const usersRouter = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : ['http://localhost:3000', 'http://localhost:19006', 'exp://localhost:19000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, error: 'Too many requests' },
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger (dev)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// Routes
app.use('/api/meetings', racesRouter);
app.use('/api/users', usersRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'OSHAR MAARIF API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// API info
app.get('/api', (_req, res) => {
  res.json({
    service: 'OSHAR MAARIF - AI Horse Racing Decision Engine',
    version: '1.0.0',
    endpoints: {
      meetings: 'GET /api/meetings',
      meetingById: 'GET /api/meetings/:id',
      raceAnalysis: 'GET /api/meetings/:meetingId/races/:raceId?bankroll=1000&riskProfile=moderate',
      userProfile: 'GET /api/users/:id',
      userBets: 'GET /api/users/:id/bets',
      placeBet: 'POST /api/users/:id/bets',
      settleBet: 'PUT /api/users/:id/bets/:betId',
    },
    riskProfiles: ['conservative', 'moderate', 'aggressive'],
    disclaimer: 'This API provides probabilistic analysis only. Gambling involves risk.',
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🏇 OSHAR MAARIF API running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   API:    http://localhost:${PORT}/api\n`);
});

module.exports = app;
