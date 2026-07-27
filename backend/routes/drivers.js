const express = require('express');
const pool  = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
router.use(authenticate);

// ─── GET /api/drivers ────────────────────────────────────────
router.get('/', requireRole(['fleet_manager', 'admin']), async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT d.*,
        u.name, u.email, u.phone, u.profile_image,
        v.registration_number AS assigned_vehicle_reg
      FROM drivers d
      JOIN users u ON d.user_id = u.id
      LEFT JOIN vehicles v ON d.assigned_vehicle_id = v.id
      ORDER BY d.rating DESC
    `);
    res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    console.error('GET /drivers error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch drivers.' });
  }
});

// ─── GET /api/drivers/:id ────────────────────────────────────
router.get('/:id', async (req, res) => {
  // Drivers can only see their own profile
  if (req.user.role === 'driver') {
    const [driverRows] = await pool.query('SELECT id FROM drivers WHERE user_id = ?', [req.user.id]);
    if (!driverRows.length || driverRows[0].id !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
  }

  try {
    const [rows] = await pool.query(`
      SELECT d.*, u.name, u.email, u.phone, u.profile_image, v.registration_number
      FROM drivers d
      JOIN users u ON d.user_id = u.id
      LEFT JOIN vehicles v ON d.assigned_vehicle_id = v.id
      WHERE d.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Driver not found.' });

    // Recent trips
    const [trips] = await pool.query(
      `SELECT s.tracking_number, s.pickup_city, s.delivery_city, s.status, s.estimated_delivery
       FROM shipments s WHERE s.driver_id = ?
       ORDER BY s.created_at DESC LIMIT 10`,
      [req.params.id]
    );

    res.json({ success: true, data: { ...rows[0], recentTrips: trips } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch driver.' });
  }
});

// ─── GET /api/drivers/me ─────────────────────────────────────
// Driver-specific: get own profile from JWT
router.get('/profile/me', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT d.*, u.name, u.email, u.phone, v.registration_number AS vehicle_reg,
        v.brand AS vehicle_brand, v.model AS vehicle_model, v.fuel_level, v.engine_status,
        v.current_speed, v.odometer, v.maintenance_score
      FROM drivers d
      JOIN users u ON d.user_id = u.id
      LEFT JOIN vehicles v ON d.assigned_vehicle_id = v.id
      WHERE d.user_id = ?`,
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Driver profile not found.' });

    // Active shipment
    const [activeShipment] = await pool.query(
      `SELECT * FROM shipments WHERE driver_id = ? AND status IN ('in_transit','loaded','out_for_delivery') LIMIT 1`,
      [rows[0].id]
    );

    res.json({ success: true, data: { ...rows[0], activeShipment: activeShipment[0] || null } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch driver profile.' });
  }
});

// ─── PATCH /api/drivers/:id ──────────────────────────────────
router.patch('/:id', requireRole(['fleet_manager', 'admin']), async (req, res) => {
  const { status, assignedVehicleId, rating, drivingScore } = req.body;
  const updates = {};
  if (status)           updates.status = status;
  if (assignedVehicleId !== undefined) updates.assigned_vehicle_id = assignedVehicleId;
  if (rating)           updates.rating = rating;
  if (drivingScore)     updates.driving_score = drivingScore;

  if (!Object.keys(updates).length) {
    return res.status(400).json({ success: false, message: 'No valid fields to update.' });
  }

  try {
    const sets = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    await pool.query(`UPDATE drivers SET ${sets} WHERE id = ?`, [...Object.values(updates), req.params.id]);
    res.json({ success: true, message: 'Driver updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update driver.' });
  }
});

module.exports = router;
