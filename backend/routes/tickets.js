// ============================================================
// FleetTrack Pro — Support Tickets API
// ============================================================

const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');

// In-memory fallback dataset when database is offline
let mockTickets = [
  {
    id: 'TCK-1001',
    ticketNumber: 'TCK-1001',
    customerId: 'CUST-001',
    customerName: 'Acme Enterprises',
    subject: 'Delayed Delivery Query - SHP-8821',
    category: 'Shipment Delay',
    priority: 'high',
    status: 'open',
    createdAt: '2026-07-20T10:30:00Z',
    messages: [
      { id: '1', sender: 'customer', text: 'Consignment SHP-8821 is stuck at Pune Hub for over 6 hours. Request update.', timestamp: '2026-07-20T10:30:00Z' },
      { id: '2', sender: 'support', text: 'Our fleet team is verifying dock congestion at Pune. Update coming shortly.', timestamp: '2026-07-20T11:00:00Z' }
    ]
  },
  {
    id: 'TCK-1002',
    ticketNumber: 'TCK-1002',
    customerId: 'CUST-002',
    customerName: 'Global Retailers',
    subject: 'Invoice GST Discrepancy',
    category: 'Billing',
    priority: 'medium',
    status: 'in_progress',
    createdAt: '2026-07-21T08:15:00Z',
    messages: [
      { id: '1', sender: 'customer', text: 'Need revised tax invoice with corporate GST number added.', timestamp: '2026-07-21T08:15:00Z' }
    ]
  }
];

// GET /api/tickets - List support tickets
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM support_tickets ORDER BY created_at DESC');
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    res.json({ success: true, count: mockTickets.length, data: mockTickets, source: 'fallback' });
  }
});

// POST /api/tickets - Create ticket
router.post('/', async (req, res) => {
  const { subject, category, priority, message, customerName } = req.body;
  const newTicketNumber = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;

  const ticketObj = {
    id: uuidv4(),
    ticketNumber: newTicketNumber,
    customerId: 'CUST-001',
    customerName: customerName || 'Valued Customer',
    subject: subject || 'General Query',
    category: category || 'Support',
    priority: priority || 'medium',
    status: 'open',
    createdAt: new Date().toISOString(),
    messages: [
      { id: '1', sender: 'customer', text: message || 'Ticket submitted.', timestamp: new Date().toISOString() }
    ]
  };

  try {
    await pool.query(
      `INSERT INTO support_tickets (id, ticket_number, customer_id, subject, category, priority, status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [ticketObj.id, ticketObj.ticketNumber, ticketObj.customerId, ticketObj.subject, ticketObj.category, ticketObj.priority, ticketObj.status]
    );
    res.status(201).json({ success: true, message: 'Support ticket created.', data: ticketObj });
  } catch (err) {
    mockTickets.unshift(ticketObj);
    res.status(201).json({ success: true, message: 'Support ticket created (local).', data: ticketObj });
  }
});

// POST /api/tickets/:id/messages - Reply to ticket
router.post('/:id/messages', async (req, res) => {
  const { id } = req.params;
  const { sender, text } = req.body;

  const newMsg = {
    id: uuidv4(),
    sender: sender || 'support',
    text: text || 'Response noted.',
    timestamp: new Date().toISOString()
  };

  const target = mockTickets.find(t => t.id === id || t.ticketNumber === id);
  if (target) {
    target.messages.push(newMsg);
    if (sender === 'support') target.status = 'in_progress';
    return res.json({ success: true, message: 'Reply recorded.', data: target });
  }

  res.status(404).json({ success: false, message: 'Ticket not found.' });
});

module.exports = router;
