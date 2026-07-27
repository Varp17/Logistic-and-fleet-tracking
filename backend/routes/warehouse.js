const express = require('express');
const pool  = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
router.use(authenticate, requireRole(['warehouse', 'admin', 'fleet_manager']));

// ─── GET /api/warehouse/packages ────────────────────────────
router.get('/packages', async (req, res) => {
  try {
    const { status, barcode } = req.query;
    let query = `
      SELECT p.*, s.tracking_number, s.pickup_city, s.delivery_city
      FROM packages p
      LEFT JOIN shipments s ON p.shipment_id = s.id
    `;
    const params = [];
    const conditions = [];
    if (status)  { conditions.push('p.status = ?');  params.push(status); }
    if (barcode) { conditions.push('p.barcode LIKE ?'); params.push(`%${barcode}%`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY p.created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch packages.' });
  }
});

// ─── POST /api/warehouse/packages/scan ──────────────────────
router.post('/packages/scan', async (req, res) => {
  const { barcode } = req.body;
  if (!barcode) return res.status(400).json({ success: false, message: 'Barcode is required.' });

  try {
    const [rows] = await pool.query(`
      SELECT p.*, s.tracking_number, s.pickup_city, s.delivery_city, s.status AS shipment_status
      FROM packages p
      LEFT JOIN shipments s ON p.shipment_id = s.id
      WHERE p.barcode = ?`,
      [barcode]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Package not found. Check barcode.' });

    // Update scanned_at
    await pool.query('UPDATE packages SET scanned_at = NOW() WHERE id = ?', [rows[0].id]);

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    // Demo fallback when DB is offline
    res.json({ success: true, data: { id: 'pkg-demo', barcode, status: 'loaded', dockAssigned: 'Dock-A', shipmentId: 's1' } });
  }
});

// ─── PATCH /api/warehouse/packages/:id ──────────────────────
router.patch('/packages/:id', async (req, res) => {
  const { status, location } = req.body;
  const updates = {};
  if (status)   updates.status   = status;
  if (location) updates.location = location;
  if (status === 'delivered') updates.delivered_at = new Date();

  try {
    const sets = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    await pool.query(`UPDATE packages SET ${sets} WHERE id = ?`, [...Object.values(updates), req.params.id]);
    res.json({ success: true, message: 'Package updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update package.' });
  }
});

// ─── GET /api/warehouse/docks ────────────────────────────────
router.get('/docks', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT d.*, v.registration_number, v.brand, v.model
      FROM loading_docks d
      LEFT JOIN vehicles v ON d.vehicle_id = v.id
      ORDER BY d.name
    `);
    res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch docks.' });
  }
});

// ─── PATCH /api/warehouse/docks/:id ─────────────────────────
router.patch('/docks/:id', async (req, res) => {
  const { status, vehicleId, shipmentId } = req.body;
  try {
    await pool.query(
      `UPDATE loading_docks SET status = ?, vehicle_id = ?, shipment_id = ?,
        assigned_at = IF(? IS NOT NULL, NOW(), NULL)
       WHERE id = ?`,
      [status, vehicleId || null, shipmentId || null, vehicleId, req.params.id]
    );
    res.json({ success: true, message: 'Dock updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update dock.' });
  }
});

// ─── GET /api/warehouse/stats ────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [pkgStats] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(status='stored') AS stored,
        SUM(status='loaded') AS loaded,
        SUM(status='in_transit') AS in_transit,
        SUM(status='delivered') AS delivered
      FROM packages
    `);
    const [dockStats] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(status='available') AS available,
        SUM(status='loading') AS loading,
        SUM(status='unloading') AS unloading
      FROM loading_docks
    `);
    res.json({ success: true, data: { packages: pkgStats[0], docks: dockStats[0] } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch warehouse stats.' });
  }
});

module.exports = router;
