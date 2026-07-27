// ============================================================
// FleetTrack Pro — Audit Logs API
// ============================================================

const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

let mockAuditLogs = [
  { id: '1', user: 'Admin User', action: 'ROLE_UPDATE', details: 'Granted Fleet Manager permissions to user Suresh Verma', timestamp: '2026-07-21T09:12:00Z', ip: '192.168.1.45' },
  { id: '2', user: 'Fleet Manager', action: 'DRIVER_ASSIGNED', details: 'Assigned Driver Vikram Singh to Vehicle TRK-101 for SHP-8821', timestamp: '2026-07-21T08:45:00Z', ip: '192.168.1.12' },
  { id: '3', user: 'Warehouse Staff', action: 'PACKAGE_SCANNED', details: 'Scanned PKG-9901 into Loading Dock B-2 (Mumbai Terminal)', timestamp: '2026-07-21T07:30:00Z', ip: '192.168.1.88' },
  { id: '4', user: 'Driver App', action: 'POD_CAPTURED', details: 'Proof of delivery signature captured for Consignment SHP-8820', timestamp: '2026-07-20T16:20:00Z', ip: '10.0.4.19' }
];

// GET /api/audit-logs - List system audit trail
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100');
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    res.json({ success: true, count: mockAuditLogs.length, data: mockAuditLogs, source: 'fallback' });
  }
});

module.exports = router;
