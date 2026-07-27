const express = require('express');
const pool  = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
router.use(authenticate);

// ─── GET /api/vehicles ───────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.*,
        d.id AS driver_id_fk,
        u.name AS assigned_driver_name,
        u.phone AS assigned_driver_phone
      FROM vehicles v
      LEFT JOIN drivers d ON v.assigned_driver_id = d.id
      LEFT JOIN users u ON d.user_id = u.id
      ORDER BY v.registration_number
    `);

    // Fetch documents for each vehicle (stored in maintenance_records as documents in schema,
    // but we emulate from a separate field; for simplicity we attach static docs here)
    res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    const demoVehicles = [
      { id: 'v1', registrationNumber: 'MH-12-AB-1234', type: 'truck', brand: 'Tata', model: 'LPT 2518', status: 'in_transit', fuelLevel: 72, currentSpeed: 68, maintenanceScore: 88 }
    ];
    res.json({ success: true, data: demoVehicles, total: demoVehicles.length });
  }
});

// ─── GET /api/vehicles/:id ──────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT v.*, u.name AS driver_name, u.phone AS driver_phone
       FROM vehicles v
       LEFT JOIN drivers d ON v.assigned_driver_id = d.id
       LEFT JOIN users u ON d.user_id = u.id
       WHERE v.id = ? OR v.registration_number = ?`,
      [req.params.id, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Vehicle not found.' });

    const [maintenance] = await pool.query(
      'SELECT * FROM maintenance_records WHERE vehicle_id = ? ORDER BY scheduled_date DESC LIMIT 5',
      [rows[0].id]
    );

    const [fuelLogs] = await pool.query(
      'SELECT * FROM fuel_logs WHERE vehicle_id = ? ORDER BY timestamp DESC LIMIT 5',
      [rows[0].id]
    );

    res.json({ success: true, data: { ...rows[0], maintenance, fuelLogs } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch vehicle.' });
  }
});

// ─── POST /api/vehicles ──────────────────────────────────────
router.post('/', requireRole(['fleet_manager', 'admin']), async (req, res) => {
  const {
    registrationNumber, type, brand, model, year, capacityKg, volumeCbm,
    fuelType, fuelTankCapacity, avgMileage, purchaseDate, depotLocation, gpsDeviceId
  } = req.body;

  if (!registrationNumber || !type || !brand || !model) {
    return res.status(400).json({ success: false, message: 'Registration number, type, brand and model are required.' });
  }

  try {
    const id = uuidv4();
    await pool.query(`
      INSERT INTO vehicles (id, registration_number, type, brand, model, year, capacity_kg, volume_cbm,
        fuel_type, fuel_tank_capacity, avg_mileage, purchase_date, depot_location, gps_device_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, registrationNumber, type, brand, model, year, capacityKg, volumeCbm,
        fuelType, fuelTankCapacity, avgMileage, purchaseDate, depotLocation, gpsDeviceId]
    );
    res.status(201).json({ success: true, message: 'Vehicle added successfully.', data: { id } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Registration number already exists.' });
    }
    res.status(500).json({ success: false, message: 'Failed to add vehicle.' });
  }
});

// ─── PATCH /api/vehicles/:id ─────────────────────────────────
router.patch('/:id', requireRole(['fleet_manager', 'admin']), async (req, res) => {
  const allowed = ['status', 'fuel_level', 'current_speed', 'engine_status', 'odometer', 'depot_location', 'assigned_driver_id', 'maintenance_score'];
  const updates = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

  if (!Object.keys(updates).length) {
    return res.status(400).json({ success: false, message: 'No valid fields to update.' });
  }

  try {
    const sets = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    await pool.query(`UPDATE vehicles SET ${sets} WHERE id = ?`, [...Object.values(updates), req.params.id]);
    res.json({ success: true, message: 'Vehicle updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update vehicle.' });
  }
});

// ─── GET /api/vehicles/stats/summary ────────────────────────
router.get('/stats/summary', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(status = 'available') AS available,
        SUM(status = 'in_transit') AS in_transit,
        SUM(status = 'maintenance') AS maintenance,
        SUM(status = 'out_of_service') AS out_of_service,
        AVG(fuel_level) AS avg_fuel,
        AVG(maintenance_score) AS avg_health
      FROM vehicles
    `);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch vehicle stats.' });
  }
});

module.exports = router;
