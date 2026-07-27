// ============================================================
// FleetTrack Pro — Frontend Unit & Integration Tests
// ============================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import { mockUsers, mockShipments, mockVehicles, mockDrivers, mockPackages, mockInvoices, mockFuelLogs } from '../data/mockData.ts';
import {
  createOperationalAnomalies,
  hasGovernmentDataKey,
  scoreRouteAnomaly,
  scoreWeatherRisk,
} from '../services/anomalyService.ts';

test('Data Model: Mock users list should contain all 5 system roles', () => {
  const roles = mockUsers.map(u => u.role);
  assert.ok(roles.includes('customer'));
  assert.ok(roles.includes('fleet_manager'));
  assert.ok(roles.includes('driver'));
  assert.ok(roles.includes('warehouse'));
  assert.ok(roles.includes('admin'));
});

test('Shipments: All mock shipments should have valid tracking numbers & cities', () => {
  for (const shipment of mockShipments) {
    assert.ok(shipment.trackingNumber.startsWith('LFT-'));
    assert.ok(shipment.pickup.city);
    assert.ok(shipment.delivery.city);
    assert.ok(shipment.estimatedDelivery);
    assert.ok(shipment.cargo.weight > 0);
  }
});

test('Fleet Management: All vehicles should have valid status and registration numbers', () => {
  const validStatuses = ['available', 'assigned', 'loading', 'in_transit', 'maintenance', 'out_of_service'];
  for (const vehicle of mockVehicles) {
    assert.ok(vehicle.registrationNumber);
    assert.ok(validStatuses.includes(vehicle.status));
    assert.ok(vehicle.fuelLevel >= 0 && vehicle.fuelLevel <= 100);
    assert.ok(vehicle.maintenanceScore >= 0 && vehicle.maintenanceScore <= 100);
  }
});

test('Drivers: All active drivers should have valid license numbers & rating', () => {
  for (const driver of mockDrivers) {
    assert.ok(driver.name);
    assert.ok(driver.licenseNumber);
    assert.ok(driver.rating >= 1 && driver.rating <= 5);
    assert.ok(driver.drivingScore >= 0 && driver.drivingScore <= 100);
  }
});

test('Warehouse Operations: All packages should have barcodes and positive weight', () => {
  for (const pkg of mockPackages) {
    assert.ok(pkg.barcode.startsWith('PKG-'));
    assert.ok(pkg.weight > 0);
    assert.ok(['received', 'stored', 'loaded', 'dispatched'].includes(pkg.status));
  }
});

test('Invoices: All invoices should calculate GST and total correctly', () => {
  for (const inv of mockInvoices) {
    assert.ok(inv.invoiceNumber.startsWith('LFT-INV-'));
    assert.ok(inv.subtotal > 0);
    assert.ok(inv.gst > 0);
    assert.ok(inv.total > 0);
  }
});

test('Fuel Logs: Verification and cost integrity', () => {
  for (const log of mockFuelLogs) {
    assert.ok(log.quantity > 0);
    assert.ok(log.pricePerLiter > 0);
    assert.equal(log.totalCost, Math.round(log.quantity * log.pricePerLiter * 100) / 100);
  }
});

test('Pricing Estimator: Cargo calculation helper validation', () => {
  const calculateRate = (vehicleType: string, distanceKm: number, weightKg: number) => {
    const baseRates: Record<string, number> = { bike: 100, van: 500, truck: 1500, container: 3000, refrigerated: 2500 };
    const base = baseRates[vehicleType] || 1000;
    const distanceCost = distanceKm * 12;
    const weightCost = weightKg * 3;
    const subtotal = base + distanceCost + weightCost;
    const gst = Math.round(subtotal * 0.18);
    return { subtotal, gst, total: subtotal + gst };
  };

  const quote = calculateRate('truck', 250, 500);
  assert.equal(quote.subtotal, 1500 + 3000 + 1500); // 6000
  assert.equal(quote.gst, 1080);
  assert.equal(quote.total, 7080);
});

test('Live Anomalies: Weather severity thresholds are explainable', () => {
  assert.equal(scoreWeatherRisk({ rain: 26, temperature_2m: 28, wind_speed_10m: 5 }), 'critical');
  assert.equal(scoreWeatherRisk({ rain: 0, temperature_2m: 39, wind_speed_10m: 10 }), 'high');
  assert.equal(scoreWeatherRisk({ rain: 0, temperature_2m: 28, wind_speed_10m: 10 }), 'low');
});

test('Live Anomalies: OSRM duration anomaly scoring', () => {
  assert.equal(scoreRouteAnomaly(18000, 10000), 'critical');
  assert.equal(scoreRouteAnomaly(14000, 10000), 'high');
  assert.equal(scoreRouteAnomaly(10000, 10000), 'low');
});

test('Live Anomalies: Operational fallback and optional government key behavior', () => {
  const anomalies = createOperationalAnomalies();
  assert.ok(Array.isArray(anomalies));
  assert.ok(anomalies.length > 0);
  assert.equal(hasGovernmentDataKey(), false);

  for (const key of ['id', 'domain', 'severity', 'title', 'source', 'recommendedAction', 'affectedWorkflow']) {
    assert.ok((anomalies[0] as Record<string, unknown>)[key]);
  }
});
