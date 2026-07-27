# Logistics & Fleet Tracking - Detailed Project Planning

## 1. Project Title

**FleetTrack Pro - Logistics & Fleet Tracking Enterprise ERP System**

FleetTrack Pro is a multi-role logistics and fleet management platform for handling shipments, vehicles, drivers, routes, warehouses, invoices, maintenance, fuel logs, customer support, analytics, and administration.

## 2. Problem Statement

Logistics companies often manage customer bookings, warehouse loading, driver assignment, vehicle tracking, proof of delivery, invoicing, fuel, and maintenance in disconnected tools. This creates delayed deliveries, weak fleet visibility, billing errors, poor driver accountability, and limited business analytics.

FleetTrack Pro solves this by providing one connected system for the complete shipment lifecycle.

## 3. Main Objective

Build a full-stack logistics ERP-style application with:

- Role-based React frontend.
- Express backend API.
- MySQL database schema and seed data.
- Shipment booking and tracking.
- Fleet and driver operations.
- Warehouse package handling.
- Driver trip and POD workflows.
- Invoice and analytics modules.

## 4. Target Users

| User | Main Responsibility |
| --- | --- |
| Customer | Books shipments, tracks consignments, views invoices, raises support tickets. |
| Fleet Manager | Manages vehicles, drivers, routes, maintenance, fuel, and shipment operations. |
| Driver | Views assigned trip, performs inspection, logs fuel, captures proof of delivery. |
| Warehouse Staff | Scans packages, manages loading docks, handles loading/unloading workflow. |
| Admin | Oversees users, fleet, shipments, analytics, audit logs, and settings. |

## 5. Technology Plan

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | React + Vite + TypeScript | Multi-role dashboard application. |
| Routing | React Router | Role-based page routes. |
| Styling | Tailwind CSS + custom CSS | Light enterprise dashboard UI with clear operational tables and role-based layouts. |
| Charts | Recharts | Analytics and KPI visualizations. |
| Maps | Leaflet / custom map visuals | Tracking, route planning, and live vehicle views. |
| Backend | Node.js + Express | REST API for logistics operations. |
| Database | MySQL schema | Relational ERP data model. |
| Auth | JWT-ready backend + frontend session demo | Login and role-based authorization. |

## 6. Important Paths

| Path | Purpose |
| --- | --- |
| `src/App.tsx` | Frontend route map and protected role routes. |
| `src/context/AuthContext.tsx` | Frontend auth/session and role helpers. |
| `src/services/api.ts` | Central frontend API client. |
| `src/types/index.ts` | TypeScript models for users, shipments, vehicles, drivers, invoices, packages, KPIs. |
| `src/data/mockData.ts` | Demo dataset used by frontend screens. |
| `src/pages/customer/` | Customer portal screens. |
| `src/pages/fleet/` | Fleet manager screens. |
| `src/pages/driver/` | Driver app screens. |
| `src/pages/warehouse/` | Warehouse dashboard screens. |
| `src/pages/admin/` | Admin dashboard screens. |
| `src/pages/analytics/AnalyticsDashboard.tsx` | Executive analytics dashboard. |
| `backend/server.js` | Express API entry point. |
| `backend/routes/` | REST route modules. |
| `backend/config/db.js` | MySQL connection pool. |
| `backend/database/schema.sql` | MySQL database schema. |
| `backend/database/seed.sql` | MySQL demo records. |
| `backend/database/runSeed.js` | Seed runner script. |
| `PROJECT_ARCHITECTURE.md` | Existing technical architecture document. |
| `PROJECT_PLANNING.md` | This planning file. |

## 7. Main Modules

### 7.1 Authentication and Role Routing

The system supports five roles:

- Customer.
- Driver.
- Fleet Manager.
- Warehouse Staff.
- Admin.

The frontend uses protected routes so each role reaches only relevant pages.

### 7.2 Customer Portal

Customer features:

- Customer dashboard.
- Book shipment.
- Track shipment.
- My shipments list.
- Invoice lookup.
- Support tickets.

Primary pages:

- `CustomerDashboard.tsx`
- `BookShipmentPage.tsx`
- `TrackShipmentPage.tsx`
- `MyShipmentsPage.tsx`
- `InvoicesPage.tsx`

### 7.3 Fleet Manager Portal

Fleet manager features:

- Fleet dashboard.
- Vehicle inventory.
- Driver management.
- Live tracking.
- Route planning.
- Maintenance planning.
- Fuel log verification.
- Shipment operation views.

Primary pages:

- `FleetDashboard.tsx`
- `VehicleManagementPage.tsx`
- `DriverManagementPage.tsx`
- `LiveTrackingPage.tsx`
- `RoutePlanningPage.tsx`
- `MaintenancePage.tsx`
- `FuelLogsPage.tsx`

### 7.4 Driver Portal

Driver features:

- Driver dashboard.
- Current trip view.
- Pre-trip inspection checklist.
- Fuel entry.
- Proof of delivery capture.

Primary pages:

- `DriverDashboard.tsx`
- `InspectionPage.tsx`
- `PODPage.tsx`

### 7.5 Warehouse Portal

Warehouse features:

- Package scanner.
- Package inventory table.
- Loading dock tracker.
- Loading/unloading status.

Primary page:

- `WarehouseDashboard.tsx`

### 7.6 Analytics Portal

Analytics features:

- Fleet utilization.
- Vehicle availability.
- Active trips.
- Completed trips.
- Delayed shipments.
- Delivery success rate.
- Revenue.
- Fuel cost.
- Maintenance cost.
- Customer satisfaction.
- CO2 emissions.

Primary page:

- `AnalyticsDashboard.tsx`

### 7.7 Admin Portal

Admin features:

- User overview.
- Fleet overview.
- Shipment management.
- Analytics access.
- Audit and settings placeholders.

Primary page:

- `AdminDashboard.tsx`

## 8. Backend API Planning

Backend base URL:

```text
http://localhost:3001/api
```

Main route groups:

| Route Group | Purpose |
| --- | --- |
| `/api/auth` | Login, logout, current user session. |
| `/api/shipments` | Shipment CRUD and status updates. |
| `/api/vehicles` | Fleet vehicle records and telemetry. |
| `/api/drivers` | Driver profiles and assignments. |
| `/api/invoices` | Invoice generation and payment status. |
| `/api/maintenance` | Vehicle maintenance records. |
| `/api/fuel-logs` | Fuel logs and verification. |
| `/api/warehouse` | Packages and loading docks. |
| `/api/analytics` | KPI and chart data. |
| `/api/notifications` | User notification records. |

## 9. Database Planning

Database file:

```text
backend/database/schema.sql
```

Database type:

```text
MySQL
```

Important tables:

- `users`
- `vehicles`
- `drivers`
- `shipments`
- `shipment_status_history`
- `routes`
- `maintenance_records`
- `fuel_logs`
- `invoices`
- `invoice_line_items`
- `packages`
- `loading_docks`
- `notifications`
- `audit_logs`
- `support_tickets`
- `ticket_messages`

## 10. End-to-End Workflow Plan

### 10.1 Shipment Booking Workflow

1. Customer logs in.
2. Customer opens Book Shipment.
3. Customer enters pickup, delivery, cargo, vehicle type, and service options.
4. System calculates estimated price.
5. Shipment record is created.
6. Tracking number is generated.
7. Shipment appears in customer and fleet views.

### 10.2 Fleet Assignment Workflow

1. Fleet manager views submitted shipment.
2. Fleet manager assigns vehicle and driver.
3. Shipment status moves to vehicle/driver assigned.
4. Driver sees assigned trip.
5. Warehouse prepares package loading.

### 10.3 Warehouse Loading Workflow

1. Warehouse staff scans packages.
2. Package status changes from received to stored/loaded.
3. Loading dock is assigned to a vehicle.
4. Shipment status moves to loaded.

### 10.4 Driver Trip Workflow

1. Driver views assigned trip.
2. Driver completes pre-trip inspection.
3. Driver starts route.
4. System simulates location, speed, fuel, and ETA.
5. Driver logs fuel if needed.
6. Driver completes proof of delivery.

### 10.5 Invoice Workflow

1. Shipment delivery is completed.
2. Invoice is generated.
3. Invoice line items calculate freight, fuel surcharge, and GST.
4. Customer views invoice.
5. Admin/fleet marks payment status.

### 10.6 Maintenance Workflow

1. Fleet manager reviews vehicle health.
2. Maintenance record is scheduled.
3. Technician completes maintenance.
4. Vehicle health score and status update.

### 10.7 Analytics Workflow

1. Operations data feeds analytics.
2. Dashboard shows revenue, utilization, delays, fuel cost, and emissions.
3. Managers use KPIs for route, fleet, and driver decisions.

## 11. Functional Requirements

The project should support:

- Role-based login.
- Protected routes.
- Shipment booking.
- Shipment tracking.
- Fleet vehicle management.
- Driver management.
- Route planning.
- Maintenance records.
- Fuel logs.
- Warehouse package scanning.
- Loading dock management.
- Proof of delivery.
- Invoice records.
- Notifications.
- Analytics.
- Admin overview.

## 12. Non-Functional Requirements

The system should be:

- Responsive.
- Easy to demonstrate.
- Strongly typed with TypeScript.
- Modular by role.
- API-ready.
- Database-backed on the backend side.
- Suitable for future production hardening.
- Visually light, clean, and easy to scan for repeated logistics work.

## 12A. UI and Content Polish Standard

The final UI should follow a light Google Cloud-style enterprise template:

- Use white page backgrounds, light blue navigation accents, neutral borders, and high-contrast text.
- Keep dashboards dense enough for operations but not crowded.
- Use consistent status colors for shipment, vehicle, driver, invoice, warehouse, and maintenance states.
- Keep driver and warehouse screens simple, touch-friendly, and mobile-ready.
- Use clear action labels such as `Book shipment`, `Assign vehicle`, `Scan package`, `Start route`, `Capture POD`, and `Generate invoice`.
- Show primary work first: active shipments, delayed shipments, available vehicles, assigned trips, and loading dock state.
- Prefer tables for repeated ERP records and cards for summaries or mobile views.

## 13. Testing Plan

Frontend checks:

```powershell
npm run build
npm run lint
```

Backend checks:

```powershell
cd backend
npm install
npm run seed
npm run dev
```

Manual test cases:

- Login with each role.
- Customer books shipment.
- Customer tracks shipment.
- Fleet manager views vehicles.
- Fleet manager checks live tracking.
- Driver completes inspection.
- Driver opens POD page.
- Warehouse scans package.
- Admin opens analytics.
- Backend `/api/health` responds.

## 14. Known Current Caveats

- Frontend authentication currently uses demo session data from mock users.
- Backend is MySQL-oriented and requires local MySQL setup and `.env` values.
- Some frontend screens use mock data for rich demonstration.
- Some route placeholders reuse dashboard pages until full CRUD screens are expanded.

## 15. Future Enhancement Plan

Future upgrades:

- Fully connect every frontend page to backend APIs.
- Add production-grade JWT refresh/session handling.
- Add real GPS device integration.
- Add driver mobile PWA mode.
- Add barcode scanner hardware integration.
- Add payment gateway integration.
- Add route optimization service.
- Add PDF invoice export.
- Add email/SMS/WhatsApp shipment notifications.
- Add customer support chat.
- Add multi-branch warehouse support.
- Add dashboard export to Excel/PDF.

## 16. Final Summary

FleetTrack Pro is planned as a complete logistics and fleet ERP system. It demonstrates multi-role workflow design, shipment lifecycle management, fleet operations, driver workflows, warehouse handling, invoices, analytics, backend API structure, and relational database planning.

## 17. Detailed Module Planning Matrix

| Module | Role | Frontend Screen | Backend/API Area | Database Tables |
| --- | --- | --- | --- | --- |
| Login and role access | All | `LoginPage.tsx` | `/api/auth` | `users`, `audit_logs` |
| Customer dashboard | Customer | `CustomerDashboard.tsx` | `/api/shipments`, `/api/invoices` | `shipments`, `invoices`, `notifications` |
| Shipment booking | Customer | `BookShipmentPage.tsx` | `POST /api/shipments` | `shipments`, `shipment_status_history`, `packages` |
| Shipment tracking | Customer | `TrackShipmentPage.tsx` | `GET /api/shipments/:id` | `shipments`, `shipment_status_history`, `routes` |
| My shipments | Customer | `MyShipmentsPage.tsx` | `GET /api/shipments` | `shipments` |
| Customer invoices | Customer | `InvoicesPage.tsx` | `/api/invoices` | `invoices`, `invoice_line_items` |
| Fleet dashboard | Fleet Manager | `FleetDashboard.tsx` | `/api/analytics/kpi` | `vehicles`, `drivers`, `shipments`, `fuel_logs` |
| Vehicle management | Fleet Manager | `VehicleManagementPage.tsx` | `/api/vehicles` | `vehicles`, `maintenance_records`, `fuel_logs` |
| Driver management | Fleet Manager | `DriverManagementPage.tsx` | `/api/drivers` | `drivers`, `users`, `vehicles` |
| Live tracking | Fleet Manager | `LiveTrackingPage.tsx` | `/api/vehicles`, `/api/shipments` | `vehicles`, `routes`, `shipments` |
| Route planning | Fleet Manager | `RoutePlanningPage.tsx` | future `/api/routes` | `routes`, `shipments`, `vehicles`, `drivers` |
| Maintenance | Fleet Manager | `MaintenancePage.tsx` | `/api/maintenance` | `maintenance_records`, `vehicles` |
| Fuel logs | Fleet Manager / Driver | `FuelLogsPage.tsx` | `/api/fuel-logs` | `fuel_logs`, `vehicles`, `drivers` |
| Driver dashboard | Driver | `DriverDashboard.tsx` | `/api/drivers/profile/me` | `drivers`, `shipments`, `vehicles` |
| Driver inspection | Driver | `InspectionPage.tsx` | future `/api/inspections` | future `vehicle_inspections` |
| Proof of delivery | Driver | `PODPage.tsx` | future `/api/pod` | `shipments`, future `proof_of_delivery` |
| Warehouse dashboard | Warehouse | `WarehouseDashboard.tsx` | `/api/warehouse` | `packages`, `loading_docks`, `shipments` |
| Analytics | Admin/Fleet | `AnalyticsDashboard.tsx` | `/api/analytics` | all operational tables |
| Admin dashboard | Admin | `AdminDashboard.tsx` | multiple admin APIs | `users`, `audit_logs`, all master data |

## 18. Detailed API Enhancement Plan

The current backend already defines the major route groups. The next implementation pass should prioritize the routes below:

| Priority | Endpoint | Enhancement |
| --- | --- | --- |
| P1 | `POST /api/shipments` | Persist all shipment booking wizard fields and generate tracking number. |
| P1 | `PATCH /api/shipments/:id/status` | Add timeline entries every time shipment status changes. |
| P1 | `GET /api/vehicles` | Return vehicles with assigned driver and active shipment counts. |
| P1 | `GET /api/drivers` | Return driver performance, current vehicle, and active trip. |
| P1 | `POST /api/fuel-logs` | Create fuel log and update vehicle fuel level. |
| P1 | `POST /api/warehouse/packages/scan` | Mark package as scanned/loaded and record dock movement. |
| P2 | `POST /api/invoices` | Generate invoice from delivered shipment with GST line items. |
| P2 | `PATCH /api/maintenance/:id` | Complete maintenance and update vehicle health score. |
| P2 | `GET /api/analytics/kpi` | Aggregate live KPIs from database tables. |
| P3 | future `/api/routes/optimize` | Store route constraints and return best route option. |
| P3 | future `/api/pod` | Store POD photo/signature/GPS proof details. |

## 19. Database Relationship Plan

Core relationships:

- One `user` can be a customer, driver, fleet manager, warehouse staff, or admin.
- One customer user can create many `shipments`.
- One `shipment` can have many `shipment_status_history` records.
- One `shipment` can have many `packages`.
- One `shipment` can generate one or more `invoices`.
- One `invoice` can have many `invoice_line_items`.
- One `vehicle` can be assigned to one driver at a time.
- One `driver` can be assigned to one active vehicle/trip at a time.
- One `vehicle` can have many `fuel_logs`.
- One `vehicle` can have many `maintenance_records`.
- One `loading_dock` can be assigned to one vehicle or shipment during a loading window.
- One user can receive many `notifications`.
- Sensitive actions should create `audit_logs`.

## 20. Detailed College Demo Flow

Use this order during presentation:

1. Open `PROJECT_PLANNING.md` and explain the logistics problem.
2. Start frontend with `npm run dev`.
3. Show Login Page and switch between roles.
4. Login as Customer and explain shipment booking.
5. Open Customer Dashboard and My Shipments.
6. Login as Fleet Manager and show fleet dashboard, vehicles, drivers, live tracking, route planning, maintenance, and fuel logs.
7. Login as Driver and show driver dashboard, inspection, current trip, and POD.
8. Login as Warehouse Staff and show package scanner/loading dock.
9. Login as Admin and show analytics/admin overview.
10. Open backend architecture and database schema.
11. Explain future improvements such as GPS, barcode hardware, payments, and PDF invoices.

## 21. Phase-Wise Enhancement Roadmap

### Phase 1: Stabilize Existing Project

- Keep current role-based frontend working.
- Keep build scripts Windows-safe.
- Keep README and planning docs updated.
- Reduce lint warnings by removing unused imports gradually.

### Phase 2: API Integration

- Connect Customer shipment booking to backend.
- Connect Fleet vehicle/driver lists to backend.
- Connect Warehouse package scanner to backend.
- Connect Invoices to backend.
- Add friendly API offline fallback messages.

### Phase 3: Database Completeness

- Add missing inspection/POD tables.
- Add route optimization persistence table if needed.
- Add richer audit logging.
- Add `.env.example` for MySQL credentials.

### Phase 4: Production-Like Features

- JWT refresh handling.
- File upload for POD photos/signatures.
- Real map/GPS integration.
- PDF invoices.
- Email/SMS shipment alerts.

## 22. Acceptance Criteria

The project is considered submission-ready when:

- `npm run build` passes.
- `npm run lint` has no blocking errors.
- Every role can login and reach its dashboard.
- Customer shipment workflow is demonstrable.
- Fleet, driver, warehouse, analytics, and admin modules are visible.
- Backend health route works after backend setup.
- Database schema explains all major project entities.
- `README.md`, `PROJECT_PLANNING.md`, and `PROJECT_ARCHITECTURE.md` are present.
