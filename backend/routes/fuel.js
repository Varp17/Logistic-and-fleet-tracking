const express = require('express');
const pool  = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
router.use(authenticate);

// ─── GET /api/fuel-logs ──────────────────────────────────────
router.get('/', requireRole(['fleet_manager', 'admin', 'driver']), async (req, res) => {
  try {
    let query = `
      SELECT f.*, v.registration_number, v.brand, v.model,
        u.name AS driver_name
      FROM fuel_logs f
      JOIN vehicles v ON f.vehicle_id = v.id
      LEFT JOIN drivers d ON f.driver_id = d.id
      LEFT JOIN users u ON d.user_id = u.id
    `;
    const params = [];

    // Drivers see only their own fuel logs
    if (req.user.role === 'driver') {
      const [drv] = await pool.query('SELECT id FROM drivers WHERE user_id = ?', [req.user.id]);
      if (drv.length) {
        query += ' WHERE f.driver_id = ?';
        params.push(drv[0].id);
      }
    }

    query += ' ORDER BY f.timestamp DESC LIMIT 100';
    const [rows] = await pool.query(query, params);

    // Summary stats
    const [stats] = await pool.query(`
      SELECT
        SUM(total_cost) AS total_cost,
        SUM(quantity) AS total_litres,
        AVG(price_per_liter) AS avg_price,
        COUNT(*) AS total_logs
      FROM fuel_logs
    `);

    res.json({ success: true, data: rows, stats: stats[0], total: rows.length });
  } catch (err) {
    console.error('GET /fuel-logs error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch fuel logs.' });
  }
});

// ─── POST /api/fuel-logs ─────────────────────────────────────
router.post('/', async (req, res) => {
  const { vehicleId, quantity, pricePerLiter, station, city, odometer, fuelType, receiptNumber } = req.body;

  if (!vehicleId || !quantity || !pricePerLiter) {
    return res.status(400).json({ success: false, message: 'Vehicle, quantity and price per liter are required.' });
  }

  try {
    // Get driver id from user
    const [drvRows] = await pool.query('SELECT id FROM drivers WHERE user_id = ?', [req.user.id]);
    const driverId = drvRows.length ? drvRows[0].id : null;

    const totalCost = +(quantity * pricePerLiter).toFixed(2);
    const id = uuidv4();

    await pool.query(`
      INSERT INTO fuel_logs (id, vehicle_id, driver_id, quantity, price_per_liter, total_cost, station, city, odometer, fuel_type, receipt_number)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, vehicleId, driverId, quantity, pricePerLiter, totalCost, station, city, odometer, fuelType || 'diesel', receiptNumber]
    );

    // Update vehicle fuel level (approximate)
    await pool.query(
      `UPDATE vehicles SET fuel_level = LEAST(100, fuel_level + ?) WHERE id = ?`,
      [Math.round((quantity / (await getFuelTankCapacity(vehicleId))) * 100), vehicleId]
    );

    res.status(201).json({ success: true, message: 'Fuel log added.', data: { id, totalCost } });
  } catch (err) {
    console.error('POST /fuel-logs error:', err);
    res.status(500).json({ success: false, message: 'Failed to add fuel log.' });
  }
});

async function getFuelTankCapacity(vehicleId) {
  const [rows] = await pool.query('SELECT fuel_tank_capacity FROM vehicles WHERE id = ?', [vehicleId]);
  return rows[0]?.fuel_tank_capacity || 300;
}

// ─── PATCH /api/fuel-logs/:id/verify ─────────────────────────
router.patch('/:id/verify', requireRole(['fleet_manager', 'admin']), async (req, res) => {
  try {
    await pool.query(
      'UPDATE fuel_logs SET verified = TRUE, verified_by = ? WHERE id = ?',
      [req.user.id, req.params.id]
    );
    res.json({ success: true, message: 'Fuel log verified.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to verify fuel log.' });
  }
});

module.exports = router;
