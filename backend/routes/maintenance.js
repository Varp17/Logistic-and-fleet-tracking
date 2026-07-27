const express = require('express');
const pool  = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
router.use(authenticate);

// ─── GET /api/maintenance ────────────────────────────────────
router.get('/', requireRole(['fleet_manager', 'admin']), async (req, res) => {
  try {
    const { status, vehicleId } = req.query;
    let query = `
      SELECT m.*, v.registration_number, v.brand, v.model, v.type AS vehicle_type
      FROM maintenance_records m
      JOIN vehicles v ON m.vehicle_id = v.id
    `;
    const params = [];
    const conditions = [];
    if (status)    { conditions.push('m.status = ?'); params.push(status); }
    if (vehicleId) { conditions.push('m.vehicle_id = ?'); params.push(vehicleId); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY m.scheduled_date ASC';

    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch maintenance records.' });
  }
});

// ─── POST /api/maintenance ───────────────────────────────────
router.post('/', requireRole(['fleet_manager', 'admin']), async (req, res) => {
  const { vehicleId, type, description, scheduledDate, cost, technician, serviceCenter, nextServiceKm } = req.body;
  if (!vehicleId || !type || !scheduledDate) {
    return res.status(400).json({ success: false, message: 'Vehicle, type and scheduled date are required.' });
  }
  try {
    const id = uuidv4();
    await pool.query(`
      INSERT INTO maintenance_records (id, vehicle_id, type, description, status, scheduled_date, cost, technician, service_center, next_service_km)
      VALUES (?, ?, ?, ?, 'scheduled', ?, ?, ?, ?, ?)`,
      [id, vehicleId, type, description, scheduledDate, cost || 0, technician, serviceCenter, nextServiceKm]
    );
    res.status(201).json({ success: true, message: 'Maintenance scheduled.', data: { id } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to schedule maintenance.' });
  }
});

// ─── PATCH /api/maintenance/:id ──────────────────────────────
router.patch('/:id', requireRole(['fleet_manager', 'admin']), async (req, res) => {
  const { status, cost, completedDate, technician, notes } = req.body;
  const updates = {};
  if (status)        updates.status         = status;
  if (cost)          updates.cost           = cost;
  if (completedDate) updates.completed_date = completedDate;
  if (technician)    updates.technician     = technician;
  if (notes)         updates.notes         = notes;
  if (status === 'completed' && !completedDate) updates.completed_date = new Date().toISOString().slice(0,10);

  try {
    const sets = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    await pool.query(`UPDATE maintenance_records SET ${sets} WHERE id = ?`, [...Object.values(updates), req.params.id]);

    // If completed, update vehicle maintenance score
    if (status === 'completed') {
      const [rec] = await pool.query('SELECT vehicle_id FROM maintenance_records WHERE id = ?', [req.params.id]);
      if (rec.length) {
        await pool.query(
          `UPDATE vehicles SET maintenance_score = LEAST(100, maintenance_score + 5) WHERE id = ?`,
          [rec[0].vehicle_id]
        );
      }
    }

    res.json({ success: true, message: 'Maintenance record updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update maintenance.' });
  }
});

module.exports = router;
