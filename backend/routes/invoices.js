const express = require('express');
const pool  = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
router.use(authenticate);

// ─── GET /api/invoices ───────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    let query = `
      SELECT i.*, u.name AS customer_name, s.tracking_number
      FROM invoices i
      JOIN users u ON i.customer_id = u.id
      LEFT JOIN shipments s ON i.shipment_id = s.id
    `;
    const params = [];
    if (req.user.role === 'customer') {
      query += ' WHERE i.customer_id = ?';
      params.push(req.user.id);
    }
    query += ' ORDER BY i.created_at DESC';

    const [rows] = await pool.query(query, params);

    // Attach line items
    const withItems = await Promise.all(rows.map(async (inv) => {
      const [items] = await pool.query(
        'SELECT * FROM invoice_line_items WHERE invoice_id = ? ORDER BY sort_order',
        [inv.id]
      );
      return { ...inv, lineItems: items };
    }));

    res.json({ success: true, data: withItems, total: rows.length });
  } catch (err) {
    console.error('GET /invoices error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch invoices.' });
  }
});

// ─── GET /api/invoices/:id ───────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT i.*, u.name, u.email, u.company, u.phone, s.tracking_number, s.pickup_city, s.delivery_city
       FROM invoices i
       JOIN users u ON i.customer_id = u.id
       LEFT JOIN shipments s ON i.shipment_id = s.id
       WHERE i.id = ? OR i.invoice_number = ?`,
      [req.params.id, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Invoice not found.' });

    const inv = rows[0];
    if (req.user.role === 'customer' && inv.customer_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const [items] = await pool.query(
      'SELECT * FROM invoice_line_items WHERE invoice_id = ? ORDER BY sort_order', [inv.id]
    );
    res.json({ success: true, data: { ...inv, lineItems: items } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch invoice.' });
  }
});

// ─── POST /api/invoices ──────────────────────────────────────
router.post('/', requireRole(['admin', 'fleet_manager']), async (req, res) => {
  const { customerId, shipmentId, lineItems, dueDate, notes } = req.body;
  if (!customerId || !lineItems?.length) {
    return res.status(400).json({ success: false, message: 'Customer ID and line items are required.' });
  }

  const subtotal = lineItems.reduce((s, i) => s + (i.amount || 0), 0);
  const gst = +(subtotal * 0.18).toFixed(2);
  const total = +(subtotal + gst).toFixed(2);
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  const id = uuidv4();

  try {
    await pool.query(`
      INSERT INTO invoices (id, invoice_number, customer_id, shipment_id, status, subtotal, gst, total, issued_date, due_date, notes)
      VALUES (?, ?, ?, ?, 'draft', ?, ?, ?, CURDATE(), ?, ?)`,
      [id, invoiceNumber, customerId, shipmentId || null, subtotal, gst, total, dueDate, notes]
    );

    for (let i = 0; i < lineItems.length; i++) {
      const item = lineItems[i];
      await pool.query(
        'INSERT INTO invoice_line_items (id, invoice_id, description, quantity, rate, amount, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [uuidv4(), id, item.description, item.quantity || 1, item.rate, item.amount, i + 1]
      );
    }

    res.status(201).json({ success: true, message: 'Invoice created.', data: { id, invoiceNumber, total } });
  } catch (err) {
    console.error('POST /invoices error:', err);
    res.status(500).json({ success: false, message: 'Failed to create invoice.' });
  }
});

// ─── PATCH /api/invoices/:id/status ─────────────────────────
router.patch('/:id/status', requireRole(['admin', 'fleet_manager']), async (req, res) => {
  const { status } = req.body;
  if (!['draft', 'sent', 'paid', 'overdue', 'cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status.' });
  }
  try {
    const extra = status === 'paid' ? ', paid_date = CURDATE()' : '';
    await pool.query(`UPDATE invoices SET status = ?${extra} WHERE id = ?`, [status, req.params.id]);
    res.json({ success: true, message: `Invoice marked as ${status}.` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update invoice status.' });
  }
});

module.exports = router;
