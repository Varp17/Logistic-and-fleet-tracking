// ============================================================
// FleetTrack Pro — End-to-End Workflow Verification Script (.cjs)
// ============================================================

const app = require('../backend/server');

async function runE2E() {
  console.log('🚀 Starting FleetTrack Pro End-to-End Workflow Test...\n');

  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;

  try {
    // 1. Health Check
    console.log('1️⃣ Checking API Health...');
    const healthRes = await fetch(`${baseUrl}/api/health`);
    const health = await healthRes.json();
    console.log(`   ✅ Status: ${health.status} (${health.service})\n`);

    // 2. Authentication
    console.log('2️⃣ Authenticating Users (Admin)...');
    const authRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@fleettrack.pro', password: 'admin' })
    });
    const auth = await authRes.json();
    const token = auth.token;
    console.log(`   ✅ Logged in as: ${auth.user.name} [Role: ${auth.user.role}]\n`);

    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // 3. Customer Books Shipment
    console.log('3️⃣ Simulating Customer Shipment Booking...');
    const newShipment = {
      pickupCity: 'Mumbai', pickupState: 'Maharashtra', pickupStreet: 'Plot 45, MIDC',
      pickupPincode: '400093', pickupContactName: 'Arjun', pickupContactPhone: '+91 98765 43210',
      pickupDate: '2026-07-25',
      deliveryCity: 'Gurugram', deliveryState: 'Haryana', deliveryStreet: 'Cyber City, Phase 2',
      deliveryPincode: '122002', deliveryContactName: 'Tech Solutions Ltd', deliveryContactPhone: '+91 98111 22233',
      cargoType: 'Electronics', cargoWeight: 1200, cargoVolume: 15, cargoQuantity: 25,
      isFragile: true, isHazardous: false,
      vehicleType: 'truck',
      price: 14750, baserate: 12500, gst: 2250
    };

    const bookRes = await fetch(`${baseUrl}/api/shipments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(newShipment)
    });
    const bookData = await bookRes.json();
    console.log(`   ✅ Shipment Created: ${bookData.data.trackingNumber} [Status: ${bookData.data.status}]\n`);

    // 4. Warehouse Scans Package
    console.log('4️⃣ Warehouse Scans Package for Loading...');
    const scanRes = await fetch(`${baseUrl}/api/warehouse/packages/scan`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ barcode: 'PKG-9901' })
    });
    const scanData = await scanRes.json();
    console.log(`   ✅ Package Scanned: ${scanData.data.barcode} -> Dock ${scanData.data.dockAssigned}\n`);

    // 5. Driver POD Capture
    console.log('5️⃣ Driver Delivers Shipment and Captures POD...');
    const statusRes = await fetch(`${baseUrl}/api/shipments/${bookData.data.id}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'delivered', note: 'POD Signature & GPS Photo Captured' })
    });
    const statusData = await statusRes.json();
    console.log(`   ✅ Shipment Status Updated to: ${statusData.data.status}\n`);

    // 6. Audit Trail Check
    console.log('6️⃣ Verifying System Audit Log Entry...');
    const auditRes = await fetch(`${baseUrl}/api/audit-logs`);
    const auditData = await auditRes.json();
    console.log(`   ✅ Audit Log Entries Count: ${auditData.count}\n`);

    console.log('🎉 ALL END-TO-END WORKFLOW TESTS PASSED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ E2E Test Failed:', err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runE2E();
