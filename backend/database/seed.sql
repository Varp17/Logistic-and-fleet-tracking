-- ============================================================
-- FleetTrack Pro — Seed Data
-- Run AFTER schema.sql
-- All passwords = "demo123"
-- ============================================================

USE fleettrack_db;

-- Disable FK checks during seed
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE ticket_messages;
TRUNCATE TABLE support_tickets;
TRUNCATE TABLE audit_logs;
TRUNCATE TABLE notifications;
TRUNCATE TABLE loading_docks;
TRUNCATE TABLE packages;
TRUNCATE TABLE invoice_line_items;
TRUNCATE TABLE invoices;
TRUNCATE TABLE fuel_logs;
TRUNCATE TABLE maintenance_records;
TRUNCATE TABLE routes;
TRUNCATE TABLE shipment_status_history;
TRUNCATE TABLE shipments;
TRUNCATE TABLE drivers;
TRUNCATE TABLE vehicles;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- ─── USERS ───────────────────────────────────────────────────
-- Password for all: demo123 (bcrypt hash)
INSERT INTO users (id, name, email, password_hash, phone, role, company, is_active, created_at) VALUES
('u1', 'Arjun Sharma',    'customer@demo.com',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 98765 43210', 'customer',      'TechCorp India Pvt Ltd', TRUE, '2024-01-15 09:00:00'),
('u2', 'Vikram Singh',    'driver@demo.com',    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 87654 32109', 'driver',        NULL,                     TRUE, '2024-02-01 09:00:00'),
('u3', 'Priya Mehta',     'fleet@demo.com',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 76543 21098', 'fleet_manager', NULL,                     TRUE, '2023-11-10 09:00:00'),
('u4', 'Ramesh Kumar',    'warehouse@demo.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 65432 10987', 'warehouse',     NULL,                     TRUE, '2024-03-05 09:00:00'),
('u5', 'Admin User',      'admin@demo.com',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 54321 09876', 'admin',         'FleetTrack HQ',          TRUE, '2023-01-01 09:00:00'),
('u6', 'Rajesh Kumar',    'driver2@demo.com',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 77889 90011', 'driver',        NULL,                     TRUE, '2023-08-15 09:00:00'),
('u7', 'Mohan Das',       'driver3@demo.com',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 88990 01122', 'driver',        NULL,                     TRUE, '2022-05-20 09:00:00'),
('u8', 'Suresh Patel',    'driver4@demo.com',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 99001 12233', 'driver',        NULL,                     TRUE, '2023-12-01 09:00:00'),
('u9', 'Neha Gupta',      'customer2@demo.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 90123 45678', 'customer',      'Global Imports Ltd',     TRUE, '2024-03-20 09:00:00'),
('u10', 'Anil Yadav',     'driver5@demo.com',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91 91234 56789', 'driver',        NULL,                     TRUE, '2022-09-15 09:00:00');

-- ─── VEHICLES ────────────────────────────────────────────────
INSERT INTO vehicles (id, registration_number, type, brand, model, year, capacity_kg, volume_cbm, fuel_type, fuel_tank_capacity, avg_mileage, purchase_date, status, depot_location, current_lat, current_lng, current_speed, fuel_level, engine_status, odometer, maintenance_score, total_trips, gps_device_id) VALUES
('v1', 'MH-12-AB-1234', 'truck',        'Tata',          'LPT 2518',      2022, 20000, 45.0,  'diesel',  300, 8.5,  '2022-03-15', 'in_transit',    'Mumbai',    19.0760,  72.8777,  68, 72, 'on',  85420,  88,  342,  'GPS001'),
('v2', 'DL-01-CD-5678', 'van',          'Mahindra',      'Supro',         2023,  3000, 12.0,  'cng',      80, 15.0, '2023-06-20', 'available',     'Delhi',     28.6139,  77.2090,   0, 55, 'off', 32100,  95,  128,  'GPS002'),
('v3', 'KA-05-EF-9012', 'container',    'Ashok Leyland', '2518 iEGR',     2021, 25000, 67.0,  'diesel',  400, 6.8,  '2021-09-10', 'maintenance',   'Bangalore', 12.9716,  77.5946,   0, 30, 'off', 142000, 65,  612,  'GPS003'),
('v4', 'TN-09-GH-3456', 'refrigerated', 'Eicher',        'Pro 3015',      2023, 10000, 28.0,  'diesel',  200, 9.2,  '2023-01-05', 'assigned',      'Chennai',   13.0827,  80.2707,  42, 89, 'on',  18900,  92,   87,  'GPS004'),
('v5', 'GJ-18-IJ-7890', 'bike',         'Hero',          'Splendor Pro',  2024,    50,  0.5,  'petrol',   12, 55.0, '2024-02-12', 'available',     'Ahmedabad', 23.0225,  72.5714,   0, 40, 'off',  8200,  98,  445,  'GPS005'),
('v6', 'MH-04-KL-2345', 'truck',        'Tata',          'Prima 4928.S',  2022, 35000, 80.0,  'diesel',  500, 7.2,  '2022-07-18', 'in_transit',    'Pune',      18.5204,  73.8567,  55, 45, 'on',  65300,  80,  201,  'GPS006'),
('v7', 'RJ-14-MN-6789', 'van',          'Force',         'Traveller 26',  2023,  2000, 10.0,  'diesel',   70, 12.5, '2023-04-10', 'available',     'Jaipur',    26.9124,  75.7873,   0, 80, 'off', 14200,  97,   67,  'GPS007'),
('v8', 'WB-06-OP-0123', 'truck',        'BharatBenz',    '1623 R',        2020, 18000, 40.0,  'diesel',  280, 8.0,  '2020-11-22', 'out_of_service','Kolkata',   22.5726,  88.3639,   0, 20, 'off', 210500, 45,  789,  'GPS008');

-- ─── DRIVERS ─────────────────────────────────────────────────
INSERT INTO drivers (id, user_id, license_number, license_expiry, experience, rating, driving_score, status, assigned_vehicle_id, trips_this_month, total_trips, total_km, salary, violations, join_date, emergency_contact, blood_group) VALUES
('d1', 'u2',  'MH-20230012345', '2028-03-15', 8,  4.7, 88, 'on_trip',   'v1', 12, 342,  245000, 35000, 0, '2024-02-01', 'Sunita Singh: +91 98765 43221', 'B+'),
('d2', 'u6',  'DL-20210056789', '2026-09-22', 12, 4.9, 95, 'available', NULL, 18, 612,  480000, 42000, 0, '2023-08-15', 'Meena Kumar: +91 77889 90012', 'A+'),
('d3', 'u7',  'KA-20180034567', '2025-07-10', 15, 4.5, 91, 'on_trip',   'v6', 14, 890,  720000, 48000, 1, '2022-05-20', 'Radha Das: +91 88990 01123',   'O+'),
('d4', 'u8',  'TN-20220078901', '2027-11-30', 5,  4.4, 82, 'available', NULL, 8,  256,  185000, 28000, 2, '2023-12-01', 'Kavita Patel: +91 99001 12234', 'AB-'),
('d5', 'u10', 'GJ-20160023456', '2026-05-18', 18, 4.2, 76, 'off_duty',  NULL, 20, 1240, 980000, 55000, 3, '2022-09-15', 'Anita Yadav: +91 91234 56790',  'B-');

-- Update vehicles with driver assignments
UPDATE vehicles SET assigned_driver_id = 'd1' WHERE id = 'v1';
UPDATE vehicles SET assigned_driver_id = 'd3' WHERE id = 'v6';

-- ─── SHIPMENTS ───────────────────────────────────────────────
INSERT INTO shipments (id, tracking_number, customer_id, customer_name, driver_id, vehicle_id, status, priority,
    pickup_street, pickup_city, pickup_state, pickup_pincode, pickup_contact_name, pickup_contact_phone, pickup_date,
    delivery_street, delivery_city, delivery_state, delivery_pincode, delivery_contact_name, delivery_contact_phone,
    cargo_type, cargo_weight, cargo_volume, cargo_quantity, cargo_description, cargo_value,
    price, base_rate, fuel_surcharge, gst, distance_km, estimated_delivery, created_at) VALUES

('s1', 'LFT-2024-001234', 'u1', 'Arjun Sharma', 'd1', 'v1', 'in_transit', 'express',
    '42 Andheri East, MIDC', 'Mumbai', 'Maharashtra', '400093', 'Warehouse In-Charge', '+91 22 1234 5678', '2024-07-20',
    '12 Connaught Place', 'Delhi', 'Delhi', '110001', 'Rajiv Gupta', '+91 11234 56789',
    'Electronics', 1200.00, 8.50, 45, 'Laptop computers and accessories', 2250000.00,
    18500.00, 14500.00, 2610.00, 1332.00, 1450, '2024-07-23 18:00:00', '2024-07-20 09:30:00'),

('s2', 'LFT-2024-001235', 'u1', 'Arjun Sharma', 'd3', 'v6', 'loaded', 'standard',
    '15 Bhosari Industrial Area', 'Pune', 'Maharashtra', '411026', 'Store Manager', '+91 20 8765 4321', '2024-07-21',
    '45 Rajouri Garden', 'Delhi', 'Delhi', '110027', 'Sanjay Verma', '+91 11345 67890',
    'Auto Parts', 8500.00, 32.00, 200, 'Engine components and spare parts', 1800000.00,
    34200.00, 28000.00, 4200.00, 2160.00, 1420, '2024-07-24 12:00:00', '2024-07-21 08:00:00'),

('s3', 'LFT-2024-001236', 'u9', 'Neha Gupta', NULL, NULL, 'confirmed', 'critical',
    '78 T Nagar', 'Chennai', 'Tamil Nadu', '600017', 'Operations Head', '+91 44 9876 5432', '2024-07-22',
    '100 Whitefield', 'Bangalore', 'Karnataka', '560066', 'IT Manager', '+91 80 2345 6789',
    'Pharmaceuticals', 500.00, 4.00, 50, 'Temperature-sensitive medicines', 4500000.00,
    12800.00, 9500.00, 1710.00, 912.00, 350, '2024-07-23 09:00:00', '2024-07-21 10:00:00'),

('s4', 'LFT-2024-001237', 'u1', 'Arjun Sharma', NULL, NULL, 'delivered', 'standard',
    '55 Nariman Point', 'Mumbai', 'Maharashtra', '400021', 'Dispatch Team', '+91 22 5678 9012', '2024-07-15',
    '22 Law Garden', 'Ahmedabad', 'Gujarat', '380006', 'Retail Manager', '+91 79 3456 7890',
    'Textiles', 3000.00, 24.00, 150, 'Cotton garments and fabrics', 900000.00,
    9800.00, 7800.00, 1170.00, 702.00, 534, '2024-07-18 16:00:00', '2024-07-15 07:00:00'),

('s5', 'LFT-2024-001238', 'u9', 'Neha Gupta', NULL, NULL, 'delayed', 'express',
    '33 Bandra West', 'Mumbai', 'Maharashtra', '400050', 'Brand Manager', '+91 22 6789 0123', '2024-07-19',
    '8 MG Road', 'Kolkata', 'West Bengal', '700001', 'GM Operations', '+91 33 4567 8901',
    'FMCG', 2200.00, 18.00, 800, 'Fast-moving consumer goods — food items', 550000.00,
    22100.00, 17500.00, 2625.00, 1575.00, 2000, '2024-07-22 20:00:00', '2024-07-19 11:00:00');

-- ─── STATUS HISTORY ──────────────────────────────────────────
INSERT INTO shipment_status_history (id, shipment_id, status, note, timestamp) VALUES
('sh1',  's1', 'submitted',       'Shipment booked online by customer.',                '2024-07-20 09:30:00'),
('sh2',  's1', 'confirmed',       'Booking confirmed and payment received.',            '2024-07-20 10:15:00'),
('sh3',  's1', 'vehicle_assigned', 'Vehicle MH-12-AB-1234 assigned.',                  '2024-07-20 11:30:00'),
('sh4',  's1', 'driver_assigned', 'Driver Vikram Singh assigned.',                     '2024-07-20 12:00:00'),
('sh5',  's1', 'loaded',          'Cargo loaded at Mumbai warehouse. 45 units.',       '2024-07-21 07:45:00'),
('sh6',  's1', 'in_transit',      'Vehicle departed Mumbai. ETA Delhi: 23rd Jul.',     '2024-07-21 09:00:00'),
('sh7',  's2', 'submitted',       'Shipment booked online by customer.',                '2024-07-21 08:00:00'),
('sh8',  's2', 'confirmed',       'Booking confirmed.',                                '2024-07-21 08:45:00'),
('sh9',  's2', 'loaded',          'Cargo loaded at Pune facility.',                    '2024-07-21 14:00:00'),
('sh10', 's3', 'submitted',       'Critical shipment booked.',                         '2024-07-21 10:00:00'),
('sh11', 's3', 'confirmed',       'Confirmed and prioritized for express handling.',   '2024-07-21 10:30:00'),
('sh12', 's4', 'submitted',       'Shipment booked.',                                  '2024-07-15 07:00:00'),
('sh13', 's4', 'in_transit',      'Departed Mumbai.',                                  '2024-07-15 09:00:00'),
('sh14', 's4', 'delivered',       'Delivered successfully. POD captured.',             '2024-07-18 15:30:00'),
('sh15', 's5', 'submitted',       'Shipment booked.',                                  '2024-07-19 11:00:00'),
('sh16', 's5', 'in_transit',      'Vehicle departed.',                                 '2024-07-19 14:00:00'),
('sh17', 's5', 'delayed',         'Delayed due to highway closure near Nagpur.',       '2024-07-20 18:00:00');

-- ─── MAINTENANCE ─────────────────────────────────────────────
INSERT INTO maintenance_records (id, vehicle_id, type, description, status, scheduled_date, cost, technician, service_center, odometer_at_service, next_service_km) VALUES
('m1', 'v1', 'oil_change',     'Regular 10,000km oil change and filter replacement.',    'scheduled',    '2024-07-25', 3500,  'Ramesh Mechanic', 'Tata Authorized, Mumbai',    85000,   95000),
('m2', 'v3', 'brake_check',    'Front and rear brake pad inspection and replacement.',   'in_progress',  '2024-07-21', 8200,  'Sunil Sharma',    'Ashok Leyland ASC, Bangalore', 142000, 162000),
('m3', 'v3', 'tyre_rotation',  'All 6 tyres rotated and pressure checked.',             'completed',    '2024-07-10', 4800,  'Sunil Sharma',    'Ashok Leyland ASC, Bangalore', 140000, 155000),
('m4', 'v6', 'engine',         'Engine tune-up and air filter replacement.',            'scheduled',    '2024-07-28', 5200,  'Vijay Motor',     'Tata Service, Pune',         65000,   75000),
('m5', 'v8', 'transmission',   'Gearbox overhaul — vehicle out of service.',            'in_progress',  '2024-07-20', 35000, 'Expert Garage',   'BharatBenz Workshop, Kolkata', 210500, 220000),
('m6', 'v2', 'battery',        'Battery replacement and electrical check.',             'completed',    '2024-06-15', 4200,  'Ankit Electric',  'Mahindra ASC, Delhi',        30000,   NULL),
('m7', 'v4', 'alignment',      'Four-wheel alignment and balancing.',                   'scheduled',    '2024-08-05', 1800,  'Wheel Expert',    'Eicher Service, Chennai',    18000,   23000),
('m8', 'v5', 'oil_change',     'Regular service — oil, filter, spark plug.',            'overdue',      '2024-07-01', 1200,  NULL,              'Hero Service, Ahmedabad',    7500,    12500);

-- ─── FUEL LOGS ───────────────────────────────────────────────
INSERT INTO fuel_logs (id, vehicle_id, driver_id, quantity, price_per_liter, total_cost, station, city, odometer, fuel_type, verified, timestamp) VALUES
('f1', 'v1', 'd1', 180, 94.50, 17010, 'HP Petrol Pump, NH48',        'Surat',     83200, 'diesel', TRUE,  '2024-07-21 07:30:00'),
('f2', 'v1', 'd1', 120, 95.00, 11400, 'Indian Oil, Udaipur',         'Udaipur',   84500, 'diesel', TRUE,  '2024-07-21 16:00:00'),
('f3', 'v6', 'd3', 200, 94.20, 18840, 'Bharat Petroleum, NH8',       'Jaipur',    63200, 'diesel', TRUE,  '2024-07-21 09:00:00'),
('f4', 'v3', 'd2', 150, 93.80, 14070, 'HP Petrol Pump, Hosur Road',  'Bangalore', 141000,'diesel', TRUE,  '2024-07-10 14:00:00'),
('f5', 'v4', 'd1', 80,  94.00,  7520, 'IOC Fuel Station, OMR',       'Chennai',   18500, 'diesel', FALSE, '2024-07-20 08:30:00'),
('f6', 'v2', 'd4', 40,  78.50,  3140, 'Indraprastha Gas, Rohini',    'Delhi',     31800, 'cng',    TRUE,  '2024-07-19 12:00:00'),
('f7', 'v5', 'd5', 10,  103.00, 1030, 'HP Petrol Pump, SG Highway',  'Ahmedabad', 8050,  'petrol', FALSE, '2024-07-18 10:30:00'),
('f8', 'v6', 'd3', 250, 94.50, 23625, 'BPCL Bunkar, NH44',           'Nagpur',    62000, 'diesel', TRUE,  '2024-07-17 15:00:00');

-- ─── INVOICES ────────────────────────────────────────────────
INSERT INTO invoices (id, invoice_number, customer_id, shipment_id, status, subtotal, gst, total, issued_date, due_date) VALUES
('i1', 'INV-2024-0234', 'u1', 's1', 'sent',    15668, 1332, 18500, '2024-07-20', '2024-08-04'),
('i2', 'INV-2024-0235', 'u1', 's2', 'draft',   29040, 2160, 34200, '2024-07-21', '2024-08-05'),
('i3', 'INV-2024-0233', 'u1', 's4', 'paid',     8330,  702,  9800, '2024-07-15', '2024-07-30'),
('i4', 'INV-2024-0231', 'u1', NULL, 'overdue', 14400, 1296, 16800, '2024-06-01', '2024-06-16'),
('i5', 'INV-2024-0236', 'u9', 's3', 'draft',   10880,  912, 12800, '2024-07-21', '2024-08-05');

INSERT INTO invoice_line_items (invoice_id, description, quantity, rate, amount, sort_order) VALUES
('i1', 'Freight Charges Mumbai–Delhi (1450 km)',  1,    14500.00, 14500.00, 1),
('i1', 'Fuel Surcharge (18% of freight)',         1,     2610.00,  2610.00, 2),
('i1', 'Express Handling Premium',                1,      558.00,   558.00, 3),
('i2', 'Freight Charges Pune–Delhi (1420 km)',    1,    28000.00, 28000.00, 1),
('i2', 'Fuel Surcharge',                         1,     4200.00,  4200.00, 2),
('i3', 'Freight Charges Mumbai–Ahmedabad',        1,     7800.00,  7800.00, 1),
('i3', 'Fuel Surcharge',                          1,     1170.00,  1170.00, 2),
('i4', 'Freight Charges (Previous Month)',        1,    12800.00, 12800.00, 1),
('i4', 'Fuel Surcharge',                          1,     1600.00,  1600.00, 2);

-- ─── PACKAGES ────────────────────────────────────────────────
INSERT INTO packages (id, shipment_id, barcode, description, weight, status, location) VALUES
('pk1', 's1', 'PKG-LFT-001234-01', 'Laptop computers — Box 1 of 5',    45.00, 'in_transit', 'Vehicle MH-12-AB-1234'),
('pk2', 's1', 'PKG-LFT-001234-02', 'Laptop computers — Box 2 of 5',    45.00, 'in_transit', 'Vehicle MH-12-AB-1234'),
('pk3', 's1', 'PKG-LFT-001234-03', 'Accessories and peripherals',       30.00, 'in_transit', 'Vehicle MH-12-AB-1234'),
('pk4', 's2', 'PKG-LFT-001235-01', 'Engine block assembly',            180.00, 'loaded',     'Dock B - Pune'),
('pk5', 's2', 'PKG-LFT-001235-02', 'Suspension components',             95.00, 'loaded',     'Dock B - Pune'),
('pk6', 's3', 'PKG-LFT-001236-01', 'Medicine — Refrigerated Box 1',     25.00, 'stored',     'Cold Store A - Chennai'),
('pk7', 's4', 'PKG-LFT-001237-01', 'Cotton garments — Bale 1',         120.00, 'delivered',  'Delivered - Ahmedabad'),
('pk8', 's5', 'PKG-LFT-001238-01', 'FMCG goods — Pallet 1',           200.00, 'in_transit', 'Delayed — In Transit');

-- ─── LOADING DOCKS ───────────────────────────────────────────
INSERT INTO loading_docks (id, name, warehouse_location, status, vehicle_id, assigned_at) VALUES
('ld1', 'Dock A', 'Mumbai Warehouse', 'loading',    'v1', '2024-07-21 07:00:00'),
('ld2', 'Dock B', 'Mumbai Warehouse', 'unloading',  'v3', '2024-07-21 09:00:00'),
('ld3', 'Dock C', 'Mumbai Warehouse', 'available',  NULL,  NULL),
('ld4', 'Dock D', 'Mumbai Warehouse', 'available',  NULL,  NULL),
('ld5', 'Dock E', 'Pune Warehouse',   'loading',   'v6',  '2024-07-21 08:30:00'),
('ld6', 'Dock F', 'Pune Warehouse',   'available',  NULL,  NULL);

-- ─── NOTIFICATIONS ───────────────────────────────────────────
INSERT INTO notifications (user_id, type, title, message, link, is_read) VALUES
('u1', 'info',    'Shipment Departed',          'Your shipment LFT-2024-001234 has departed Mumbai.', '/customer/track', FALSE),
('u1', 'success', 'Invoice Paid',               'Invoice INV-2024-0233 has been marked as paid.',    '/customer/invoices', TRUE),
('u1', 'warning', 'Delivery Delayed',           'LFT-2024-001238 is delayed by ~8 hours.',           '/customer/track', FALSE),
('u3', 'warning', 'Vehicle Insurance Expiring', 'KA-05-EF-9012 insurance expires in 60 days.',       '/fleet/vehicles', FALSE),
('u3', 'alert',   'Maintenance Due',            'MH-12-AB-1234 oil change due in 580 km.',           '/fleet/maintenance', FALSE),
('u3', 'error',   'Vehicle Out of Service',     'WB-06-OP-0123 is currently out of service.',        '/fleet/vehicles', FALSE),
('u2', 'info',    'New Trip Assigned',          'Trip to Delhi has been assigned to you.',            '/driver', FALSE),
('u4', 'info',    'New Package Arrived',        'Package PKG-LFT-001236-01 received at cold store.', '/warehouse', FALSE);

-- ─── AUDIT LOGS ──────────────────────────────────────────────
INSERT INTO audit_logs (user_id, user_email, action, resource, resource_id, status, ip_address, timestamp) VALUES
('u5', 'admin@demo.com',    'User Login',          'Auth',       'u5',  'success', '192.168.1.100', '2024-07-21 14:05:00'),
('u3', 'fleet@demo.com',    'Shipment Approved',   'Shipment',   's1',  'success', '192.168.1.101', '2024-07-21 13:45:00'),
('u3', 'fleet@demo.com',    'Vehicle Updated',     'Vehicle',    'v1',  'success', '192.168.1.101', '2024-07-21 13:30:00'),
('u3', 'fleet@demo.com',    'Driver Assigned',     'Shipment',   's1',  'success', '192.168.1.101', '2024-07-21 12:00:00'),
(NULL, 'unknown@attacker.com','Failed Login',      'Auth',       NULL,  'error',   '45.33.32.156',  '2024-07-21 11:22:00'),
('u5', 'admin@demo.com',    'Invoice Generated',   'Invoice',    'i1',  'success', '192.168.1.100', '2024-07-21 10:00:00'),
('u4', 'warehouse@demo.com','Package Scanned',     'Package',    'pk1', 'success', '192.168.1.102', '2024-07-21 09:30:00'),
('u1', 'customer@demo.com', 'Shipment Booked',     'Shipment',   's1',  'success', '192.168.1.50',  '2024-07-20 09:30:00');

-- ─── SUPPORT TICKETS ─────────────────────────────────────────
INSERT INTO support_tickets (id, ticket_number, customer_id, shipment_id, subject, description, status, priority) VALUES
('t1', 'TKT-2024-0089', 'u1', 's5', 'Shipment Delay — Urgent', 'My express shipment LFT-2024-001238 is delayed by 8+ hours. Need update.', 'in_progress', 'high'),
('t2', 'TKT-2024-0090', 'u9', 's3', 'Cold Chain Confirmation', 'Please confirm cold-chain maintained for pharma shipment LFT-2024-001236.', 'open', 'critical');

INSERT INTO ticket_messages (ticket_id, sender_name, message, is_internal) VALUES
('t1', 'Arjun Sharma',  'My express shipment LFT-2024-001238 is delayed by 8+ hours. I need it by tomorrow morning.', FALSE),
('t1', 'Support Agent', 'We apologize for the delay. Your shipment is delayed due to highway closure near Nagpur. ETA updated to July 23rd.', FALSE),
('t2', 'Neha Gupta',    'Please confirm the cold chain is being maintained throughout transit for the pharma shipment.', FALSE),
('t2', 'Support Agent', 'Hello Neha, our refrigerated vehicle maintains 2-8°C. We will send you a temperature log on delivery.', FALSE);

COMMIT;
