// ============================================================
// FleetTrack Pro — Express.js Backend Server
// ============================================================

require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger (dev)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toLocaleTimeString('en-IN')}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── Routes ──────────────────────────────────────────────────
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/shipments',     require('./routes/shipments'));
app.use('/api/vehicles',      require('./routes/vehicles'));
app.use('/api/drivers',       require('./routes/drivers'));
app.use('/api/invoices',      require('./routes/invoices'));
app.use('/api/maintenance',   require('./routes/maintenance'));
app.use('/api/fuel-logs',     require('./routes/fuel'));
app.use('/api/warehouse',     require('./routes/warehouse'));
app.use('/api/analytics',     require('./routes/analytics'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/tickets',       require('./routes/tickets'));
app.use('/api/audit-logs',    require('./routes/audit'));

// ─── Health Check ────────────────────────────────────────────
app.get('/api/health', async (_req, res) => {
  let dbOk = false;
  try {
    const pool = require('./config/db');
    await pool.query('SELECT 1');
    dbOk = true;
  } catch { /* pass */ }

  res.json({
    status: 'ok',
    service: 'FleetTrack Pro API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: dbOk ? 'connected' : 'disconnected',
    uptime: Math.round(process.uptime()) + 's',
  });
});

// ─── 404 Handler ─────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

// ─── Global Error Handler ────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ─── Start Server ────────────────────────────────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════╗');
    console.log('║      FleetTrack Pro — Backend API            ║');
    console.log(`║      http://localhost:${PORT}                   ║`);
    console.log('╠══════════════════════════════════════════════╣');
    console.log('║  Endpoints:                                  ║');
    console.log('║  POST /api/auth/login                        ║');
    console.log('║  GET  /api/shipments                         ║');
    console.log('║  GET  /api/vehicles                          ║');
    console.log('║  GET  /api/drivers                           ║');
    console.log('║  GET  /api/invoices                          ║');
    console.log('║  GET  /api/analytics/kpi                     ║');
    console.log('║  GET  /api/warehouse/packages                ║');
    console.log('║  GET  /api/health                            ║');
    console.log('╚══════════════════════════════════════════════╝');
    console.log('');
  });
}

module.exports = app;
