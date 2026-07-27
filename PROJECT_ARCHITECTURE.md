# FleetTrack Pro — Logistics & Fleet Tracking Enterprise ERP System
This document provides an end-to-end overview of the **FleetTrack Pro** architecture, data flows, database schemas, API routes, user roles, and implementation file paths.

---

## 1. System Vision & Architecture
FleetTrack Pro is a production-ready enterprise logistics and fleet tracking system designed to manage the entire lifecycle of shipments—from initial customer booking to warehouse loading, live GPS route optimization, driver execution, proof-of-delivery (POD) capture, invoicing, and real-time KPI analytical reporting.

### Tech Stack
- **Frontend**: Vite + React + TypeScript + Recharts (KPI Data Visualizations) + Leaflet (GPS Maps)
- **Backend**: Node.js + Express.js REST API
- **Database**: MySQL 8.x (with 16 tables covering all ERP operations)

---

## 2. Directory Structure & Key File Paths

```
v:/COLLEGE PROJECTS/Logistics-&-Fleet-Tracking/
├── index.html                       # Frontend entry (with SEO metadata)
├── vite.config.ts                   # Vite configuration (with backend reverse proxy /api)
├── package.json                     # Frontend dependencies
├── tsconfig.app.json                # TypeScript app compilation rules
├── src/
│   ├── main.tsx                     # React root mount point
│   ├── App.tsx                      # Application Router (30+ roles-based routes)
│   ├── types/
│   │   └── index.ts                 # Central TypeScript interfaces (User, Vehicle, Shipment etc.)
│   ├── data/
│   │   └── mockData.ts              # Rich Indian logistics mock seed dataset
│   ├── services/
│   │   └── api.ts                   # Central Axios/Fetch API request service layer
│   ├── context/
│   │   └── AuthContext.tsx          # Authentication state and role-based helpers
│   ├── styles/
│   │   └── global.css               # Central Dark Glassmorphism Design System CSS
│   ├── components/
│   │   └── layout/
│   │       ├── AppShell.tsx         # Responsive dashboard structural shell
│   │       ├── Sidebar.tsx          # Dynamic role-based navigation sidebar
│   │       └── Header.tsx           # Notifications panel and user profile header
│   └── pages/
│       ├── auth/
│       │   └── LoginPage.tsx        # Login page with direct role-switching selector
│       ├── customer/
│       │   ├── CustomerDashboard.tsx # Customer KPI metrics and active bookings overview
│       │   ├── BookShipmentPage.tsx # Multi-step booking wizard with pricing logic
│       │   ├── TrackShipmentPage.tsx # Live tracking status history & route timeline
│       │   ├── MyShipmentsPage.tsx  # Customer shipments list with filter & search
│       │   └── InvoicesPage.tsx     # Invoices lookup & inline invoice view
│       ├── fleet/
│       │   ├── FleetDashboard.tsx   # Fleet operations, alert feed, and utilization graphs
│       │   ├── VehicleManagementPage.tsx # Vehicles inventory list & details slide-out panel
│       │   ├── DriverManagementPage.tsx # Drivers rating table & details slide-out panel
│       │   ├── LiveTrackingPage.tsx # Live telemetry with moving GPS map simulation
│       │   ├── RoutePlanningPage.tsx # AI route optimization & constraints builder
│       │   ├── MaintenancePage.tsx  # Preventive maintenance planner & logs
│       │   └── FuelLogsPage.tsx     # Fleet fuel logs history & verification logs
│       ├── driver/
│       │   ├── DriverDashboard.tsx  # Driver tasklist, vehicle specs, and active trip card
│       │   ├── InspectionPage.tsx   # Pre-trip vehicle inspection checklist (Pass/Warn/Fail)
│       │   └── PODPage.tsx          # Proof of Delivery capture (Photo, Signature, GPS)
│       ├── warehouse/
│       │   └── WarehouseDashboard.tsx # Package scanner, inventory table, and loading dock tracker
│       ├── analytics/
│       │   └── AnalyticsDashboard.tsx # Executive reports (CO2, financial, driver scores)
│       └── admin/
│           └── AdminDashboard.tsx   # Admin dashboard: users management, audit log, settings
│
└── backend/
    ├── server.js                    # Express.js entry point & route initialization
    ├── package.json                 # Backend Node.js dependencies
    ├── .env                         # Server environment variables config
    ├── config/
    │   └── db.js                    # MySQL connection pool configuration
    ├── middleware/
    │   └── auth.js                  # JWT validation & role checking middleware
    ├── database/
    │   ├── schema.sql               # MySQL database tables schema (16 tables)
    │   ├── seed.sql                 # Data populate seed script
    │   └── runSeed.js               # SQL seed file runner script
    └── routes/
        ├── auth.js                  # Login/logout & user sessions
        ├── shipments.js             # Shipments CRUD and status history updates
        ├── vehicles.js              # Vehicle telemetries and status updates
        ├── drivers.js               # Driver assignments and profile updates
        ├── invoices.js              # Invoice generation and payment processing
        ├── maintenance.js           # Maintenance task logs
        ├── fuel.js                  # Fuel log submissions & approval verification
        ├── warehouse.js             # Package scans & loading dock assignments
        ├── analytics.js             # Real-time dashboard KPI aggregates
        └── notifications.js         # Notification dispatch endpoints
```

---

## 3. Database Schema (`backend/database/schema.sql`)
The MySQL schema defines **16 highly structured tables** enforcing relational database integrity:

1. **`users`**: System-wide authentication profiles. Defines the client/employee role.
2. **`vehicles`**: Tracks vehicle registration number, type, brand, status, speed, fuel level, odometer, and maintenance health score.
3. **`drivers`**: Relates driver metadata (rating, driving score, salary, violations) to a corresponding `users` row.
4. **`shipments`**: Central shipment records. Details pickup address, delivery address, cargo specs (weight, quantity, volume), price, and ETA.
5. **`shipment_status_history`**: Tracks shipment timeline transitions (submitted → confirmed → loaded → in_transit → delivered).
6. **`routes`**: GPS navigation routes including waypoint coordinates, total distance, ETA, toll cost, and started/completed timestamps.
7. **`maintenance_records`**: Vehicle health schedules. Tracks service types, technician names, odometer readings, and costs.
8. **`fuel_logs`**: Tracks refuels (station name, quantity, price per liter, total cost) with manager verification status.
9. **`invoices`**: Financial bills generated from shipment deliveries.
10. **`invoice_line_items`**: Breakdown of charges (base freight, fuel surcharge, express premiums).
11. **`packages`**: Granular package details with barcodes mapped to shipments for physical sorting.
12. **`loading_docks`**: Tracks warehouse physical bays (loading, unloading, or available) and assigned vehicles.
13. **`notifications`**: Dispatched alerts visible on the top-right header panel.
14. **`audit_logs`**: Security logs tracking sensitive API actions, users, resources, and request outcome statuses.
15. **`support_tickets`**: Customer service tickets linked to deliveries.
16. **`ticket_messages`**: Live message threads inside support tickets.

---

## 4. Complete REST API Routes

### 🔑 Authentication (`routes/auth.js`)
- `POST /api/auth/login` - Authenticates user, issues JWT, logs success/failure in `audit_logs`.
- `POST /api/auth/logout` - Disposes session tokens.
- `GET /api/auth/me` - Retrives decoded JWT identity details.

### 📦 Shipments (`routes/shipments.js`)
- `GET /api/shipments` - Fetches active shipments. Filtered for customers to their own records; managers see all.
- `GET /api/shipments/:id` - Fetches single shipment with status history.
- `POST /api/shipments` - Generates new shipment, assigns tracking number (`LFT-YYYY-XXXXXX`), and logs audit entry.
- `PATCH /api/shipments/:id/status` - Updates shipment state and inserts history timeline entry.

### 🚛 Vehicles (`routes/vehicles.js`)
- `GET /api/vehicles` - List of vehicles with driver assignments.
- `GET /api/vehicles/:id` - Complete vehicle profile with recent maintenance and fuel histories.
- `POST /api/vehicles` - Creates a new vehicle record.
- `PATCH /api/vehicles/:id` - Updates telemetry (speed, fuel level, odometer).
- `GET /api/vehicles/stats/summary` - Aggregates fleet size, availability, and average health.

### 👥 Drivers (`routes/drivers.js`)
- `GET /api/drivers` - Lists drivers, scores, ratings, and salaries.
- `GET /api/drivers/:id` - Retrives single driver profile and trip record.
- `GET /api/drivers/profile/me` - Custom endpoint for Driver App self-profile.
- `PATCH /api/drivers/:id` - Updates rating, score, or vehicle assignment.

### 🧾 Invoices (`routes/invoices.js`)
- `GET /api/invoices` - Invoices list. Filtered by role.
- `GET /api/invoices/:id` - Invoice detail preview.
- `POST /api/invoices` - Generates invoice, computes GST (18%) and line items.
- `PATCH /api/invoices/:id/status` - Marks invoice as sent, paid, or overdue.

### 🔧 Maintenance (`routes/maintenance.js`)
- `GET /api/maintenance` - Lists scheduled, in-progress, or completed records.
- `POST /api/maintenance` - Schedules a new preventive check.
- `PATCH /api/maintenance/:id` - Logs completion and updates vehicle health score.

### ⛽ Fuel Management (`routes/fuel.js`)
- `GET /api/fuel-logs` - List of refueling logs.
- `POST /api/fuel-logs` - Logs a new fuel fill-up, auto-updates vehicle fuel level.
- `PATCH /api/fuel-logs/:id/verify` - Fleet manager verification.

### 📦 Warehouse (`routes/warehouse.js`)
- `GET /api/warehouse/packages` - Package inventory search.
- `POST /api/warehouse/packages/scan` - Package scanner confirmation.
- `GET /api/warehouse/docks` - Loading dock availability tracker.
- `PATCH /api/warehouse/docks/:id` - Binds vehicle to dock.

### 📊 Analytics & KPIs (`routes/analytics.js`)
- `GET /api/analytics/kpi` - Aggregates fleet utilization, delivery rates, carbon emissions, and total revenue.
- `GET /api/analytics/revenue` - Retrives daily revenue values for charts.
- `GET /api/analytics/trips` - Retrives daily trip values for charts.
- `GET /api/analytics/fuel-trend` - Retrives fuel cost trends.

---

## 5. Live Simulation Features (Frontend)
- **Live Moving Map**: `LiveTrackingPage.tsx` simulates truck location changes, updating speed and fuel telemetry dynamically on an SVG map of India.
- **AI Route Optimizer**: `RoutePlanningPage.tsx` simulates calculation constraints (toll avoidance, traffic, vehicle capacity) and ranks optimal routes based on a efficiency score.
- **POD Signatures**: `PODPage.tsx` provides drivers with interactive signature capture, camera photo uploads, and automatic GPS geo-coordinates binding.
- **Multi-Role Selector**: `LoginPage.tsx` includes instant shortcut profiles to test dashboards for **Customer, Fleet Manager, Driver, Warehouse Staff, and Admin**.
