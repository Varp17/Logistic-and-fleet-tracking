import type {
  User, Vehicle, Driver, Shipment, Route, MaintenanceRecord,
  FuelLog, Invoice, Notification, Package, LoadingDock, SupportTicket, KPIData, DailyMetric
} from '../types';

// ─── Users ───────────────────────────────────────────────────
export const mockUsers: User[] = [
  { id: 'u1', name: 'Arjun Sharma', email: 'customer@demo.com', phone: '+91 98765 43210', role: 'customer', company: 'TechCorp India', createdAt: '2024-01-15', isActive: true },
  { id: 'u2', name: 'Vikram Singh', email: 'driver@demo.com', phone: '+91 87654 32109', role: 'driver', createdAt: '2024-02-01', isActive: true },
  { id: 'u3', name: 'Priya Mehta', email: 'fleet@demo.com', phone: '+91 76543 21098', role: 'fleet_manager', createdAt: '2023-11-10', isActive: true },
  { id: 'u4', name: 'Ramesh Kumar', email: 'warehouse@demo.com', phone: '+91 65432 10987', role: 'warehouse', createdAt: '2024-03-05', isActive: true },
  { id: 'u5', name: 'Admin User', email: 'admin@demo.com', phone: '+91 54321 09876', role: 'admin', createdAt: '2023-01-01', isActive: true },
];

// ─── Vehicles ────────────────────────────────────────────────
export const mockVehicles: Vehicle[] = [
  {
    id: 'v1', registrationNumber: 'MH-12-AB-1234', type: 'truck', brand: 'Tata', model: 'LPT 2518',
    year: 2022, capacityKg: 20000, volumeCbm: 45, fuelType: 'diesel', gpsDeviceId: 'GPS001',
    odometer: 85420, fuelTankCapacity: 300, avgMileage: 8.5, purchaseDate: '2022-03-15',
    status: 'in_transit', depotLocation: 'Mumbai', currentLat: 19.076, currentLng: 72.8777,
    currentSpeed: 68, fuelLevel: 72, engineStatus: 'on', maintenanceScore: 88,
    totalTrips: 342, assignedDriverId: 'd1',
    documents: [
      { type: 'registration', number: 'RC-MH12AB1234', expiryDate: '2032-03-14', uploadedAt: '2022-03-15' },
      { type: 'insurance', number: 'INS-2024-MH1234', expiryDate: '2025-03-14', uploadedAt: '2024-03-15' },
      { type: 'fitness', number: 'FIT-2024-001', expiryDate: '2025-03-14', uploadedAt: '2024-03-10' },
    ]
  },
  {
    id: 'v2', registrationNumber: 'DL-01-CD-5678', type: 'van', brand: 'Mahindra', model: 'Supro',
    year: 2023, capacityKg: 3000, volumeCbm: 12, fuelType: 'cng', gpsDeviceId: 'GPS002',
    odometer: 32100, fuelTankCapacity: 80, avgMileage: 15, purchaseDate: '2023-06-20',
    status: 'available', depotLocation: 'Delhi', currentLat: 28.6139, currentLng: 77.2090,
    currentSpeed: 0, fuelLevel: 55, engineStatus: 'off', maintenanceScore: 95,
    totalTrips: 128, assignedDriverId: undefined,
    documents: [
      { type: 'registration', number: 'RC-DL01CD5678', expiryDate: '2033-06-19', uploadedAt: '2023-06-20' },
      { type: 'insurance', number: 'INS-2024-DL5678', expiryDate: '2025-06-19', uploadedAt: '2024-06-20' },
    ]
  },
  {
    id: 'v3', registrationNumber: 'KA-05-EF-9012', type: 'container', brand: 'Ashok Leyland', model: '2518 iEGR',
    year: 2021, capacityKg: 25000, volumeCbm: 67, fuelType: 'diesel', gpsDeviceId: 'GPS003',
    odometer: 142000, fuelTankCapacity: 400, avgMileage: 6.8, purchaseDate: '2021-09-10',
    status: 'maintenance', depotLocation: 'Bangalore', currentLat: 12.9716, currentLng: 77.5946,
    currentSpeed: 0, fuelLevel: 30, engineStatus: 'off', maintenanceScore: 65,
    totalTrips: 612, assignedDriverId: undefined,
    documents: [
      { type: 'registration', number: 'RC-KA05EF9012', expiryDate: '2031-09-09', uploadedAt: '2021-09-10' },
      { type: 'insurance', number: 'INS-2023-KA9012', expiryDate: '2024-09-09', uploadedAt: '2023-09-10' },
    ]
  },
  {
    id: 'v4', registrationNumber: 'TN-09-GH-3456', type: 'refrigerated', brand: 'Eicher', model: 'Pro 3015',
    year: 2023, capacityKg: 10000, volumeCbm: 28, fuelType: 'diesel', gpsDeviceId: 'GPS004',
    odometer: 18900, fuelTankCapacity: 200, avgMileage: 9.2, purchaseDate: '2023-01-05',
    status: 'assigned', depotLocation: 'Chennai', currentLat: 13.0827, currentLng: 80.2707,
    currentSpeed: 42, fuelLevel: 89, engineStatus: 'on', maintenanceScore: 92,
    totalTrips: 87, assignedDriverId: 'd2',
    documents: [
      { type: 'registration', number: 'RC-TN09GH3456', expiryDate: '2033-01-04', uploadedAt: '2023-01-05' },
      { type: 'insurance', number: 'INS-2024-TN3456', expiryDate: '2025-01-04', uploadedAt: '2024-01-05' },
    ]
  },
  {
    id: 'v5', registrationNumber: 'GJ-18-IJ-7890', type: 'bike', brand: 'Hero', model: 'Splendor Pro',
    year: 2024, capacityKg: 50, volumeCbm: 0.5, fuelType: 'petrol', gpsDeviceId: 'GPS005',
    odometer: 8200, fuelTankCapacity: 12, avgMileage: 55, purchaseDate: '2024-02-12',
    status: 'available', depotLocation: 'Ahmedabad', currentLat: 23.0225, currentLng: 72.5714,
    currentSpeed: 0, fuelLevel: 40, engineStatus: 'off', maintenanceScore: 98,
    totalTrips: 445, assignedDriverId: undefined,
    documents: [
      { type: 'registration', number: 'RC-GJ18IJ7890', expiryDate: '2034-02-11', uploadedAt: '2024-02-12' },
      { type: 'insurance', number: 'INS-2024-GJ7890', expiryDate: '2025-02-11', uploadedAt: '2024-02-12' },
    ]
  },
  {
    id: 'v6', registrationNumber: 'MH-04-KL-2345', type: 'truck', brand: 'Tata', model: 'Prima 4928.S',
    year: 2022, capacityKg: 35000, volumeCbm: 80, fuelType: 'diesel', gpsDeviceId: 'GPS006',
    odometer: 62000, fuelTankCapacity: 500, avgMileage: 5.5, purchaseDate: '2022-07-18',
    status: 'in_transit', depotLocation: 'Pune', currentLat: 18.5204, currentLng: 73.8567,
    currentSpeed: 74, fuelLevel: 61, engineStatus: 'on', maintenanceScore: 79,
    totalTrips: 201, assignedDriverId: 'd3',
    documents: [
      { type: 'registration', number: 'RC-MH04KL2345', expiryDate: '2032-07-17', uploadedAt: '2022-07-18' },
      { type: 'insurance', number: 'INS-2024-MH2345', expiryDate: '2025-07-17', uploadedAt: '2024-07-18' },
    ]
  },
];

// ─── Drivers ─────────────────────────────────────────────────
export const mockDrivers: Driver[] = [
  {
    id: 'd1', name: 'Vikram Singh', phone: '+91 87654 32109', email: 'vikram@fleetco.com',
    licenseNumber: 'MH1220230045678', licenseExpiry: '2030-08-15', experience: 8, rating: 4.7,
    drivingScore: 88, status: 'on_trip', assignedVehicleId: 'v1', totalTrips: 342, totalKm: 142800,
    salary: 35000, joinDate: '2016-03-12', violations: 2, emergencyContact: '+91 98765 11111',
    currentLat: 19.076, currentLng: 72.8777, tripsThisMonth: 22, fuelEfficiencyScore: 85
  },
  {
    id: 'd2', name: 'Suresh Patel', phone: '+91 76543 21890', email: 'suresh@fleetco.com',
    licenseNumber: 'TN0920210034567', licenseExpiry: '2029-05-22', experience: 5, rating: 4.4,
    drivingScore: 82, status: 'on_trip', assignedVehicleId: 'v4', totalTrips: 87, totalKm: 38400,
    salary: 28000, joinDate: '2019-09-01', violations: 0, emergencyContact: '+91 87654 22222',
    currentLat: 13.0827, currentLng: 80.2707, tripsThisMonth: 15, fuelEfficiencyScore: 90
  },
  {
    id: 'd3', name: 'Rajesh Kumar', phone: '+91 65432 10978', email: 'rajesh@fleetco.com',
    licenseNumber: 'MH0420200056789', licenseExpiry: '2028-11-30', experience: 12, rating: 4.9,
    drivingScore: 95, status: 'on_trip', assignedVehicleId: 'v6', totalTrips: 201, totalKm: 98500,
    salary: 42000, joinDate: '2012-06-20', violations: 1, emergencyContact: '+91 76543 33333',
    currentLat: 18.5204, currentLng: 73.8567, tripsThisMonth: 18, fuelEfficiencyScore: 78
  },
  {
    id: 'd4', name: 'Anil Yadav', phone: '+91 54321 09867', email: 'anil@fleetco.com',
    licenseNumber: 'DL0120190067890', licenseExpiry: '2027-04-10', experience: 9, rating: 4.2,
    drivingScore: 76, status: 'available', assignedVehicleId: undefined, totalTrips: 256, totalKm: 118700,
    salary: 32000, joinDate: '2015-10-05', violations: 4, emergencyContact: '+91 65432 44444',
    tripsThisMonth: 12, fuelEfficiencyScore: 72
  },
  {
    id: 'd5', name: 'Mohan Desai', phone: '+91 43210 98765', email: 'mohan@fleetco.com',
    licenseNumber: 'GJ1820220078901', licenseExpiry: '2031-09-25', experience: 3, rating: 4.5,
    drivingScore: 91, status: 'off_duty', assignedVehicleId: undefined, totalTrips: 145, totalKm: 42100,
    salary: 26000, joinDate: '2021-07-14', violations: 0, emergencyContact: '+91 54321 55555',
    tripsThisMonth: 8, fuelEfficiencyScore: 94
  },
];

// ─── Shipments ───────────────────────────────────────────────
export const mockShipments: Shipment[] = [
  {
    id: 's1', trackingNumber: 'LFT-2024-001234', customerId: 'u1', customerName: 'Arjun Sharma',
    pickup: { street: '45 BKC Complex', city: 'Mumbai', state: 'Maharashtra', pincode: '400051', lat: 19.0660, lng: 72.8685, contactPerson: 'Arjun Sharma', phone: '+91 98765 43210', date: '2024-07-20', time: '09:00' },
    delivery: { street: '12 Connaught Place', city: 'Delhi', state: 'Delhi', pincode: '110001', lat: 28.6315, lng: 77.2167, receiverName: 'Rajiv Gupta', receiverPhone: '+91 11234 56789' },
    cargo: { type: 'Electronics', weight: 450, volume: 2.8, quantity: 25, fragile: true, hazardous: false, temperatureControlled: false, dimensions: { l: 80, w: 60, h: 40 } },
    vehicleType: 'truck', vehicleId: 'v1', driverId: 'd1', routeId: 'r1',
    status: 'in_transit',
    statusHistory: [
      { status: 'submitted', timestamp: '2024-07-19T10:00:00Z', updatedBy: 'Arjun Sharma', note: 'Shipment submitted' },
      { status: 'approved', timestamp: '2024-07-19T11:30:00Z', updatedBy: 'Priya Mehta', note: 'Approved by fleet manager' },
      { status: 'vehicle_assigned', timestamp: '2024-07-19T14:00:00Z', updatedBy: 'Priya Mehta', note: 'Truck MH-12-AB-1234 assigned' },
      { status: 'driver_assigned', timestamp: '2024-07-19T14:30:00Z', updatedBy: 'Priya Mehta', note: 'Driver Vikram Singh assigned' },
      { status: 'loaded', timestamp: '2024-07-20T08:30:00Z', updatedBy: 'Ramesh Kumar', note: 'All packages loaded' },
      { status: 'in_transit', timestamp: '2024-07-20T09:15:00Z', updatedBy: 'Vikram Singh', note: 'Trip started from Mumbai depot' },
    ],
    additionalServices: ['Insurance', 'Express Delivery'],
    documents: ['invoice.pdf', 'eway_bill.pdf'],
    estimatedDelivery: '2024-07-21T18:00:00Z', price: 28500, invoiceId: 'inv1',
    createdAt: '2024-07-19T10:00:00Z', updatedAt: '2024-07-20T09:15:00Z', priority: 'express'
  },
  {
    id: 's2', trackingNumber: 'LFT-2024-001235', customerId: 'u1', customerName: 'Arjun Sharma',
    pickup: { street: 'Whitefield ITPL Road', city: 'Bangalore', state: 'Karnataka', pincode: '560066', lat: 12.9716, lng: 77.7480, contactPerson: 'TechCorp Bangalore', phone: '+91 80123 45678', date: '2024-07-18', time: '14:00' },
    delivery: { street: '7 Marine Drive', city: 'Mumbai', state: 'Maharashtra', pincode: '400020', lat: 18.9438, lng: 72.8235, receiverName: 'Anita Desai', receiverPhone: '+91 22345 67890' },
    cargo: { type: 'Machinery Parts', weight: 1200, volume: 8.5, quantity: 6, fragile: false, hazardous: false, temperatureControlled: false, dimensions: { l: 150, w: 100, h: 80 } },
    vehicleType: 'truck', vehicleId: 'v6', driverId: 'd3', routeId: 'r2',
    status: 'delivered',
    statusHistory: [
      { status: 'submitted', timestamp: '2024-07-17T09:00:00Z', updatedBy: 'Arjun Sharma', note: 'Submitted' },
      { status: 'delivered', timestamp: '2024-07-20T16:30:00Z', updatedBy: 'Rajesh Kumar', note: 'Delivered successfully' },
    ],
    additionalServices: ['Insurance', 'Loading', 'Unloading'],
    documents: ['invoice.pdf'],
    estimatedDelivery: '2024-07-20T12:00:00Z', actualDelivery: '2024-07-20T16:30:00Z',
    price: 45000, invoiceId: 'inv2', createdAt: '2024-07-17T09:00:00Z',
    updatedAt: '2024-07-20T16:30:00Z', priority: 'normal', customerRating: 5,
    pod: { photo: '', signature: '', timestamp: '2024-07-20T16:30:00Z', gps: { lat: 18.9438, lng: 72.8235 }, remarks: 'Delivered in good condition', deliveredBy: 'Rajesh Kumar' }
  },
  {
    id: 's3', trackingNumber: 'LFT-2024-001236', customerId: 'u1', customerName: 'Arjun Sharma',
    pickup: { street: 'Sector 63 Industrial Area', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301', lat: 28.6269, lng: 77.3748, contactPerson: 'Warehouse Team', phone: '+91 12034 56789', date: '2024-07-22', time: '10:00' },
    delivery: { street: 'Plot 45 GIDC Estate', city: 'Ahmedabad', state: 'Gujarat', pincode: '382445', lat: 23.0225, lng: 72.5714, receiverName: 'Rohit Shah', receiverPhone: '+91 79234 56789' },
    cargo: { type: 'Textiles', weight: 800, volume: 15, quantity: 120, fragile: false, hazardous: false, temperatureControlled: false, dimensions: { l: 200, w: 150, h: 120 } },
    vehicleType: 'truck', status: 'confirmed',
    statusHistory: [
      { status: 'submitted', timestamp: '2024-07-21T09:00:00Z', updatedBy: 'Arjun Sharma', note: 'Submitted' },
      { status: 'confirmed', timestamp: '2024-07-21T12:00:00Z', updatedBy: 'Priya Mehta', note: 'Payment received, confirmed' },
    ],
    additionalServices: ['Packaging'],
    documents: ['gst_invoice.pdf'],
    estimatedDelivery: '2024-07-24T18:00:00Z', price: 18500,
    createdAt: '2024-07-21T09:00:00Z', updatedAt: '2024-07-21T12:00:00Z', priority: 'normal'
  },
  {
    id: 's4', trackingNumber: 'LFT-2024-001237', customerId: 'u1', customerName: 'Arjun Sharma',
    pickup: { street: 'Perambur Industrial Area', city: 'Chennai', state: 'Tamil Nadu', pincode: '600011', lat: 13.1185, lng: 80.2484, contactPerson: 'Production Manager', phone: '+91 44123 45678', date: '2024-07-21', time: '08:00' },
    delivery: { street: 'Banjara Hills Road No.12', city: 'Hyderabad', state: 'Telangana', pincode: '500034', lat: 17.4126, lng: 78.4492, receiverName: 'Sridhar Rao', receiverPhone: '+91 40234 56789' },
    cargo: { type: 'Pharmaceuticals', weight: 250, volume: 3, quantity: 500, fragile: true, hazardous: false, temperatureControlled: true, dimensions: { l: 60, w: 40, h: 30 } },
    vehicleType: 'refrigerated', vehicleId: 'v4', driverId: 'd2',
    status: 'loaded',
    statusHistory: [
      { status: 'submitted', timestamp: '2024-07-20T14:00:00Z', updatedBy: 'Arjun Sharma', note: 'Submitted' },
      { status: 'loaded', timestamp: '2024-07-21T07:45:00Z', updatedBy: 'Ramesh Kumar', note: 'Temperature-controlled cargo loaded' },
    ],
    additionalServices: ['Insurance', 'Temperature Controlled'],
    documents: ['invoice.pdf', 'insurance_cert.pdf'],
    estimatedDelivery: '2024-07-22T14:00:00Z', price: 22000,
    createdAt: '2024-07-20T14:00:00Z', updatedAt: '2024-07-21T07:45:00Z', priority: 'critical'
  },
];

// ─── Routes ──────────────────────────────────────────────────
export const mockRoutes: Route[] = [
  {
    id: 'r1', name: 'Mumbai → Delhi Highway Route', shipmentId: 's1', vehicleId: 'v1', driverId: 'd1',
    stops: [
      { id: 'stop1', address: { street: '45 BKC Complex', city: 'Mumbai', state: 'MH', pincode: '400051', lat: 19.0660, lng: 72.8685 }, type: 'pickup', estimatedArrival: '2024-07-20T09:00:00Z', actualArrival: '2024-07-20T09:10:00Z', status: 'reached' },
      { id: 'stop2', address: { street: 'NH48 Checkpoint', city: 'Surat', state: 'GJ', pincode: '395003', lat: 21.1702, lng: 72.8311 }, type: 'checkpoint', estimatedArrival: '2024-07-20T14:00:00Z', status: 'pending' },
      { id: 'stop3', address: { street: '12 Connaught Place', city: 'Delhi', state: 'DL', pincode: '110001', lat: 28.6315, lng: 77.2167 }, type: 'delivery', estimatedArrival: '2024-07-21T18:00:00Z', status: 'pending' },
    ],
    totalDistanceKm: 1450, estimatedDurationHrs: 22, fuelCostEstimate: 8700, tollCost: 1200,
    waypoints: [
      { lat: 19.0660, lng: 72.8685 }, { lat: 20.9517, lng: 74.7749 }, { lat: 21.1702, lng: 72.8311 },
      { lat: 23.0225, lng: 72.5714 }, { lat: 25.5941, lng: 73.7361 }, { lat: 28.6315, lng: 77.2167 }
    ],
    optimizationType: 'fastest', status: 'active', startedAt: '2024-07-20T09:15:00Z'
  },
];

// ─── Maintenance ─────────────────────────────────────────────
export const mockMaintenance: MaintenanceRecord[] = [
  { id: 'm1', vehicleId: 'v1', type: 'oil_change', status: 'scheduled', scheduledDate: '2024-07-28', odometer: 90000, cost: 3500, description: 'Regular oil and filter change at 90k km' },
  { id: 'm2', vehicleId: 'v3', type: 'brake_check', status: 'in_progress', scheduledDate: '2024-07-21', odometer: 142000, cost: 8000, description: 'Full brake system inspection and pad replacement', technician: 'Ravi Mechanic' },
  { id: 'm3', vehicleId: 'v3', type: 'tyre_rotation', status: 'completed', scheduledDate: '2024-07-15', odometer: 140000, cost: 2000, description: 'Tyre rotation and pressure check', technician: 'Ravi Mechanic' },
  { id: 'm4', vehicleId: 'v6', type: 'alignment', status: 'scheduled', scheduledDate: '2024-07-30', odometer: 65000, cost: 1500, description: 'Wheel alignment and balancing' },
  { id: 'm5', vehicleId: 'v2', type: 'battery', status: 'scheduled', scheduledDate: '2024-08-05', odometer: 35000, cost: 5500, description: 'Battery replacement recommended' },
];

// ─── Fuel Logs ───────────────────────────────────────────────
export const mockFuelLogs: FuelLog[] = [
  { id: 'f1', vehicleId: 'v1', driverId: 'd1', station: 'HP Petrol Pump, Surat', quantity: 120, pricePerLiter: 94.5, totalCost: 11340, odometer: 84800, timestamp: '2024-07-20T12:30:00Z', receipt: 'receipt_f1.jpg', verified: true },
  { id: 'f2', vehicleId: 'v6', driverId: 'd3', station: 'BPCL, Pune Highway', quantity: 80, pricePerLiter: 93.8, totalCost: 7504, odometer: 61500, timestamp: '2024-07-21T08:00:00Z', receipt: 'receipt_f2.jpg', verified: true },
  { id: 'f3', vehicleId: 'v4', driverId: 'd2', station: 'IOC, Chennai', quantity: 45, pricePerLiter: 95.2, totalCost: 4284, odometer: 18600, timestamp: '2024-07-21T06:30:00Z', receipt: 'receipt_f3.jpg', verified: false },
];

// ─── Invoices ────────────────────────────────────────────────
export const mockInvoices: Invoice[] = [
  {
    id: 'inv1', invoiceNumber: 'LFT-INV-2024-0234', shipmentId: 's1', customerId: 'u1', customerName: 'Arjun Sharma',
    lineItems: [
      { description: 'Freight Charges (Mumbai → Delhi, 1450 km)', amount: 21000 },
      { description: 'Express Delivery Surcharge', amount: 3500 },
      { description: 'Cargo Insurance Premium', amount: 1200 },
      { description: 'Fuel Surcharge (12%)', amount: 2520 },
    ],
    subtotal: 28220, gst: 5080, discount: 800, total: 32500,
    status: 'sent', issuedDate: '2024-07-20', dueDate: '2024-08-03', notes: 'Payment due within 14 days'
  },
  {
    id: 'inv2', invoiceNumber: 'LFT-INV-2024-0233', shipmentId: 's2', customerId: 'u1', customerName: 'Arjun Sharma',
    lineItems: [
      { description: 'Freight Charges (Bangalore → Mumbai, 980 km)', amount: 35000 },
      { description: 'Loading & Unloading Charges', amount: 3000 },
      { description: 'Cargo Insurance Premium', amount: 2500 },
      { description: 'Fuel Surcharge (12%)', amount: 4200 },
    ],
    subtotal: 44700, gst: 8046, discount: 2246, total: 50500,
    status: 'paid', issuedDate: '2024-07-18', dueDate: '2024-08-01', paidDate: '2024-07-22'
  },
  {
    id: 'inv3', invoiceNumber: 'LFT-INV-2024-0232', shipmentId: 's3', customerId: 'u1', customerName: 'Arjun Sharma',
    lineItems: [
      { description: 'Freight Charges (Noida → Ahmedabad)', amount: 14000 },
      { description: 'Packaging Charges', amount: 1500 },
      { description: 'Fuel Surcharge (12%)', amount: 1680 },
    ],
    subtotal: 17180, gst: 3092, discount: 0, total: 20272,
    status: 'draft', issuedDate: '2024-07-21', dueDate: '2024-08-04'
  },
];

// ─── Notifications ───────────────────────────────────────────
export const mockNotifications: Notification[] = [
  { id: 'n1', userId: 'u1', title: 'Shipment In Transit', message: 'Your shipment LFT-2024-001234 has departed Mumbai and is en route to Delhi.', type: 'info', read: false, createdAt: '2024-07-20T09:15:00Z', category: 'shipment', link: '/track/s1' },
  { id: 'n2', userId: 'u1', title: 'Invoice Generated', message: 'Invoice LFT-INV-2024-0234 for ₹32,500 has been generated. Due: Aug 3.', type: 'info', read: false, createdAt: '2024-07-20T10:00:00Z', category: 'payment' },
  { id: 'n3', userId: 'u3', title: 'Insurance Expiry Alert', message: 'Vehicle KA-05-EF-9012 insurance expires on 09 Sep 2024. Please renew immediately.', type: 'warning', read: false, createdAt: '2024-07-21T08:00:00Z', category: 'vehicle' },
  { id: 'n4', userId: 'u3', title: 'Maintenance Due', message: 'Vehicle MH-12-AB-1234 is due for oil change in 580 km.', type: 'warning', read: true, createdAt: '2024-07-21T07:00:00Z', category: 'maintenance' },
  { id: 'n5', userId: 'u2', title: 'New Trip Assigned', message: 'Trip Mumbai → Delhi has been assigned to you. Departure: Today 09:00.', type: 'success', read: true, createdAt: '2024-07-19T14:30:00Z', category: 'shipment' },
  { id: 'n6', userId: 'u1', title: 'Delivery Confirmed', message: 'Shipment LFT-2024-001235 has been delivered to Anita Desai. Rating the delivery?', type: 'success', read: true, createdAt: '2024-07-20T16:35:00Z', category: 'shipment' },
];

// ─── Packages ─────────────────────────────────────────────────
export const mockPackages: Package[] = [
  { id: 'pkg1', barcode: 'PKG-LFT-001234-01', shipmentId: 's1', description: 'Electronics Box 1 of 25', weight: 18, status: 'loaded', location: 'Truck MH-12-AB-1234', scannedAt: '2024-07-20T08:20:00Z' },
  { id: 'pkg2', barcode: 'PKG-LFT-001234-02', shipmentId: 's1', description: 'Electronics Box 2 of 25', weight: 18, status: 'loaded', location: 'Truck MH-12-AB-1234', scannedAt: '2024-07-20T08:22:00Z' },
  { id: 'pkg3', barcode: 'PKG-LFT-001236-01', shipmentId: 's3', description: 'Textile Bundle 1 of 120', weight: 6.5, status: 'stored', location: 'Bay A-12', scannedAt: '2024-07-21T10:30:00Z' },
  { id: 'pkg4', barcode: 'PKG-LFT-001237-01', shipmentId: 's4', description: 'Pharmaceutical Case 1 of 10', weight: 25, status: 'loaded', location: 'Refrigerated v4', scannedAt: '2024-07-21T07:40:00Z' },
];

// ─── Loading Docks ───────────────────────────────────────────
export const mockLoadingDocks: LoadingDock[] = [
  { id: 'dock1', name: 'Dock A', status: 'loading', vehicleId: 'v1', assignedAt: '2024-07-20T08:00:00Z' },
  { id: 'dock2', name: 'Dock B', status: 'available' },
  { id: 'dock3', name: 'Dock C', status: 'unloading', vehicleId: 'v3', assignedAt: '2024-07-21T07:00:00Z' },
  { id: 'dock4', name: 'Dock D', status: 'available' },
  { id: 'dock5', name: 'Dock E', status: 'occupied', vehicleId: 'v4', assignedAt: '2024-07-21T07:30:00Z' },
];

// ─── Support Tickets ──────────────────────────────────────────
export const mockTickets: SupportTicket[] = [
  {
    id: 'tkt1', ticketNumber: 'TKT-2024-0089', customerId: 'u1', shipmentId: 's1',
    subject: 'Shipment Delayed', description: 'My shipment was supposed to arrive today but still showing in transit.',
    status: 'in_progress', priority: 'high', createdAt: '2024-07-21T10:00:00Z',
    messages: [
      { sender: 'Arjun Sharma', message: 'My shipment LFT-2024-001234 is delayed. Please advise.', timestamp: '2024-07-21T10:00:00Z' },
      { sender: 'Support Agent', message: 'We are looking into this. The vehicle is currently near Udaipur and should reach by evening.', timestamp: '2024-07-21T10:30:00Z' },
    ]
  },
];

// ─── KPI Data ─────────────────────────────────────────────────
export const mockKPIData: KPIData = {
  fleetUtilization: 76, vehicleAvailability: 83, activeTrips: 3, completedTrips: 1247,
  delayedShipments: 12, deliverySuccessRate: 94.2, totalRevenue: 4850000,
  fuelCost: 680000, maintenanceCost: 145000, avgDeliveryTime: 18.5,
  customerSatisfaction: 4.3, nps: 62, carbonEmissions: 1840,
  newCustomers: 47, revenuePerVehicle: 808333
};

export const mockDailyRevenue: DailyMetric[] = [
  { date: 'Jul 1', value: 145000 }, { date: 'Jul 2', value: 162000 }, { date: 'Jul 3', value: 138000 },
  { date: 'Jul 4', value: 195000 }, { date: 'Jul 5', value: 178000 }, { date: 'Jul 6', value: 168000 },
  { date: 'Jul 7', value: 210000 }, { date: 'Jul 8', value: 185000 }, { date: 'Jul 9', value: 172000 },
  { date: 'Jul 10', value: 198000 }, { date: 'Jul 11', value: 225000 }, { date: 'Jul 12', value: 215000 },
  { date: 'Jul 13', value: 190000 }, { date: 'Jul 14', value: 242000 }, { date: 'Jul 15', value: 228000 },
];

export const mockDailyTrips: DailyMetric[] = [
  { date: 'Jul 1', value: 24 }, { date: 'Jul 2', value: 28 }, { date: 'Jul 3', value: 22 },
  { date: 'Jul 4', value: 31 }, { date: 'Jul 5', value: 29 }, { date: 'Jul 6', value: 26 },
  { date: 'Jul 7', value: 35 }, { date: 'Jul 8', value: 30 }, { date: 'Jul 9', value: 27 },
  { date: 'Jul 10', value: 32 }, { date: 'Jul 11', value: 38 }, { date: 'Jul 12', value: 34 },
  { date: 'Jul 13', value: 29 }, { date: 'Jul 14', value: 40 }, { date: 'Jul 15', value: 36 },
];

export const mockFuelTrend: DailyMetric[] = [
  { date: 'Jul 1', value: 42000 }, { date: 'Jul 2', value: 48000 }, { date: 'Jul 3', value: 39000 },
  { date: 'Jul 4', value: 55000 }, { date: 'Jul 5', value: 51000 }, { date: 'Jul 6', value: 46000 },
  { date: 'Jul 7', value: 58000 }, { date: 'Jul 8', value: 52000 }, { date: 'Jul 9', value: 44000 },
  { date: 'Jul 10', value: 49000 }, { date: 'Jul 11', value: 61000 }, { date: 'Jul 12', value: 55000 },
  { date: 'Jul 13', value: 47000 }, { date: 'Jul 14', value: 63000 }, { date: 'Jul 15', value: 59000 },
];

export const DEMO_CREDENTIALS = [
  { role: 'customer', email: 'customer@demo.com', name: 'Customer Portal' },
  { role: 'driver', email: 'driver@demo.com', name: 'Driver App' },
  { role: 'fleet_manager', email: 'fleet@demo.com', name: 'Fleet Manager' },
  { role: 'warehouse', email: 'warehouse@demo.com', name: 'Warehouse' },
  { role: 'admin', email: 'admin@demo.com', name: 'Admin Panel' },
]


