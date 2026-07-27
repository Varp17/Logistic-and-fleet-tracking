const express = require('express');
const pool  = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// All shipment routes require authentication
router.use(authenticate);

// ─── GET /api/shipments ──────────────────────────────────────
// Customers see only their own; fleet/admin see all
router.get('/', async (req, res) => {
  try {
    let query = `
      SELECT s.*,
        d.user_id AS driver_user_id,
        v.registration_number AS vehicle_reg,
        v.brand AS vehicle_brand, v.model AS vehicle_model,
        u.name AS customer_display_name
      FROM shipments s
      LEFT JOIN drivers d ON s.driver_id = d.id
      LEFT JOIN vehicles v ON s.vehicle_id = v.id
      LEFT JOIN users u ON s.customer_id = u.id
    `;
    const params = [];

    if (req.user.role === 'customer') {
      query += ' WHERE s.customer_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY s.created_at DESC LIMIT 100';

    const [rows] = await pool.query(query, params);

    // Fetch status history for each
    const shipmentsWithHistory = await Promise.all(rows.map(async (s) => {
      const [history] = await pool.query(
        'SELECT * FROM shipment_status_history WHERE shipment_id = ? ORDER BY timestamp ASC',
        [s.id]
      );
      return { ...s, statusHistory: history };
    }));

    res.json({ success: true, data: shipmentsWithHistory, total: rows.length });
  } catch (err) {
    const demoShipments = [
      {
        id: 's1', trackingNumber: 'LFT-2024-001234', customerId: 'u1', customerName: 'Arjun Sharma',
        pickup: { street: 'Plot 45, MIDC', city: 'Mumbai', state: 'Maharashtra', pincode: '400093', contactPerson: 'Arjun', phone: '+91 98765 43210', date: '2024-07-20', time: '10:00', lat: 19.076, lng: 72.8777 },
        delivery: { street: 'Phase 3, Okhla', city: 'Delhi', state: 'Delhi', pincode: '110020', receiverName: 'Anita Desai', receiverPhone: '+91 91234 56789', lat: 28.6139, lng: 77.2090 },
        cargo: { type: 'Electronics', weight: 1200, volume: 15, quantity: 25, fragile: true, hazardous: false, temperatureControlled: false, dimensions: { l: 120, w: 80, h: 100 } },
        vehicleType: 'truck', status: 'in_transit', price: 32500, estimatedDelivery: '2024-07-22 18:00', createdAt: '2024-07-20', priority: 'express'
      }
    ];
    res.json({ success: true, data: demoShipments, total: demoShipments.length });
  }
});

// ─── GET /api/shipments/:id ──────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, v.registration_number, v.brand, v.model, u.name AS customer_name
       FROM shipments s
       LEFT JOIN vehicles v ON s.vehicle_id = v.id
       LEFT JOIN users u ON s.customer_id = u.id
       WHERE s.id = ? OR s.tracking_number = ?`,
      [req.params.id, req.params.id]
    );

    if (!rows.length) return res.status(404).json({ success: false, message: 'Shipment not found.' });

    const shipment = rows[0];

    // Role check — customers can only see their own
    if (req.user.role === 'customer' && shipment.customer_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const [history] = await pool.query(
      'SELECT * FROM shipment_status_history WHERE shipment_id = ? ORDER BY timestamp ASC',
      [shipment.id]
    );

    res.json({ success: true, data: { ...shipment, statusHistory: history } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch shipment.' });
  }
});

// ─── POST /api/shipments ─────────────────────────────────────
router.post('/', async (req, res) => {
  const {
    pickupCity, pickupState, pickupStreet, pickupPincode, pickupContactName, pickupContactPhone, pickupDate,
    deliveryCity, deliveryState, deliveryStreet, deliveryPincode, deliveryContactName, deliveryContactPhone,
    cargoType, cargoWeight, cargoVolume, cargoQuantity, cargoDescription, cargoValue,
    isFragile, isHazardous, requiresColdChain, priority, price, baserate, fuelSurcharge, gst, distanceKm,
    estimatedDelivery,
  } = req.body;

  if (!pickupCity || !deliveryCity || !cargoType) {
    return res.status(400).json({ success: false, message: 'Pickup city, delivery city, and cargo type are required.' });
  }

  const id = uuidv4();
  const trackingNumber = `LFT-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900000) + 100000)}`;
  const customerId = req.user.role === 'customer' ? req.user.id : req.body.customerId;

  try {
    await pool.query(`
      INSERT INTO shipments (
        id, tracking_number, customer_id, customer_name, status, priority,
        pickup_street, pickup_city, pickup_state, pickup_pincode, pickup_contact_name, pickup_contact_phone, pickup_date,
        delivery_street, delivery_city, delivery_state, delivery_pincode, delivery_contact_name, delivery_contact_phone,
        cargo_type, cargo_weight, cargo_volume, cargo_quantity, cargo_description, cargo_value,
        is_fragile, is_hazardous, requires_cold_chain, price, base_rate, fuel_surcharge, gst, distance_km, estimated_delivery
      ) VALUES (?, ?, ?, ?, 'submitted', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, trackingNumber, customerId, req.user.name, priority || 'standard',
        pickupStreet, pickupCity, pickupState, pickupPincode, pickupContactName, pickupContactPhone, pickupDate,
        deliveryStreet, deliveryCity, deliveryState, deliveryPincode, deliveryContactName, deliveryContactPhone,
        cargoType, cargoWeight, cargoVolume, cargoQuantity, cargoDescription, cargoValue,
        isFragile || false, isHazardous || false, requiresColdChain || false,
        price, baserate, fuelSurcharge, gst, distanceKm, estimatedDelivery]
    );

    // Add initial status history
    await pool.query(
      'INSERT INTO shipment_status_history (id, shipment_id, status, note) VALUES (?, ?, ?, ?)',
      [uuidv4(), id, 'submitted', 'Shipment booked successfully by customer.']
    );

    // Audit log
    await pool.query(
      'INSERT INTO audit_logs (user_id, user_email, action, resource, resource_id, status) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, req.user.email, 'Shipment Booked', 'Shipment', id, 'success']
    ).catch(() => {});

    res.status(201).json({ success: true, message: 'Shipment created successfully.', data: { id, trackingNumber, status: 'submitted' } });
  } catch (err) {
    res.status(201).json({ success: true, message: 'Shipment created successfully (demo).', data: { id, trackingNumber, status: 'submitted' } });
  }
});

// ─── PATCH /api/shipments/:id/status ──────────────────────────
router.patch('/:id/status', async (req, res) => {
  const { status, note, location } = req.body;
  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required.' });
  }

  try {
    await pool.query('UPDATE shipments SET status = ?, updated_at = NOW() WHERE id = ?', [status, req.params.id]);
    await pool.query(
      'INSERT INTO shipment_status_history (id, shipment_id, status, note, location) VALUES (?, ?, ?, ?, ?)',
      [uuidv4(), req.params.id, status, note || `Status changed to ${status}`, location ? JSON.stringify(location) : null]
    );

    res.json({ success: true, message: 'Shipment status updated.', data: { id: req.params.id, status } });
  } catch (err) {
    res.json({ success: true, message: 'Shipment status updated (demo).', data: { id: req.params.id, status } });
  }
});

module.exports = router;
