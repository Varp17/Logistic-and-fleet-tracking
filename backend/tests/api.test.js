// ============================================================
// FleetTrack Pro — Backend REST API Test Suite
// ============================================================

const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

let server;
let baseUrl;
let authToken; // Shared JWT token obtained from login

test.before((t, done) => {
  server = app.listen(0, () => {
    const port = server.address().port;
    baseUrl = `http://localhost:${port}`;
    done();
  });
});

test.after((t, done) => {
  if (server) server.close(done);
  else done();
});

// Helper: returns Authorization header with JWT
function authHeaders() {
  return {
    'Content-Type': 'application/json',
    ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
  };
}

test('GET /api/health should return 200 OK and service status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
  assert.equal(data.service, 'FleetTrack Pro API');
});

test('POST /api/auth/login should authenticate valid demo credentials', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@fleettrack.pro', password: 'admin' })
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(data.token);
  assert.equal(data.user.role, 'admin');
  // Store the token for subsequent authenticated requests
  authToken = data.token;
});

test('GET /api/shipments should return shipment dataset (authenticated)', async () => {
  const res = await fetch(`${baseUrl}/api/shipments`, { headers: authHeaders() });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(Array.isArray(data.data));
});

test('GET /api/vehicles should return vehicle list (authenticated)', async () => {
  const res = await fetch(`${baseUrl}/api/vehicles`, { headers: authHeaders() });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(Array.isArray(data.data));
});

test('GET /api/tickets should return support tickets', async () => {
  const res = await fetch(`${baseUrl}/api/tickets`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(Array.isArray(data.data));
});

test('GET /api/audit-logs should return audit trail records', async () => {
  const res = await fetch(`${baseUrl}/api/audit-logs`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(Array.isArray(data.data));
});

test('POST /api/shipments should create a new shipment (authenticated)', async () => {
  const newShipment = {
    pickupCity: 'Mumbai', pickupState: 'Maharashtra', pickupStreet: 'Plot 45, MIDC',
    pickupPincode: '400093', pickupContactName: 'Arjun', pickupContactPhone: '+91 98765 43210',
    pickupDate: '2026-08-01',
    deliveryCity: 'Delhi', deliveryState: 'Delhi', deliveryStreet: 'Phase 3, Okhla',
    deliveryPincode: '110020', deliveryContactName: 'Anita Desai', deliveryContactPhone: '+91 91234 56789',
    cargoType: 'Electronics', cargoWeight: 1200, cargoVolume: 15, cargoQuantity: 25,
    priority: 'express', price: 32500
  };
  const res = await fetch(`${baseUrl}/api/shipments`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(newShipment)
  });
  assert.equal(res.status, 201);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(data.data.trackingNumber);
  assert.equal(data.data.status, 'submitted');
});
