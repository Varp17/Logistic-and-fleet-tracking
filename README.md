# FleetTrack Pro - Logistics and Fleet Tracking

FleetTrack Pro is an end-to-end logistics ERP project with customer, fleet manager, driver, warehouse, analytics, and admin portals. It demonstrates shipment booking, tracking, fleet and driver management, warehouse handling, route planning, maintenance, fuel logs, proof of delivery, invoices, and business analytics.

## Quick Start - Frontend

```powershell
npm install
npm run dev
```

## Quick Start - Backend

```powershell
cd backend
npm install
npm run seed
npm run dev
```

The backend is designed for MySQL and uses `backend/database/schema.sql` plus `backend/database/seed.sql`.

Backend base URL:

```text
http://localhost:3001/api
```

Health route:

```text
http://localhost:3001/api/health
```

## Main Documentation

- `PROJECT_PLANNING.md` - full project planning, roles, modules, workflows, testing, and future scope.
- `PROJECT_ARCHITECTURE.md` - technical architecture, file paths, APIs, and database structure.

## Important Paths

- `src/App.tsx` - route configuration.
- `src/context/AuthContext.tsx` - demo authentication and roles.
- `src/services/api.ts` - frontend API client.
- `src/types/index.ts` - TypeScript domain models.
- `backend/server.js` - Express API entry point.
- `backend/database/schema.sql` - MySQL database schema.
- `backend/routes/` - backend route handlers.

## Roles

- Customer
- Fleet Manager
- Driver
- Warehouse Staff
- Admin

## End-to-End Demo Flow

1. Start the frontend with `npm run dev`.
2. Login as Customer and book or track a shipment.
3. Login as Fleet Manager to review vehicles, drivers, routes, maintenance, and fuel logs.
4. Login as Driver to view the assigned trip, inspection workflow, and proof of delivery page.
5. Login as Warehouse Staff to show package scanning and dock management.
6. Login as Admin to show operations overview and analytics.
7. Open `PROJECT_ARCHITECTURE.md` and `backend/database/schema.sql` to explain backend and database planning.

## UI Direction

The next UI improvement pass should use a light, Google Cloud-inspired dashboard style:

- Clean white surfaces with pale blue and neutral grey structure.
- Dense but readable logistics tables for shipments, drivers, vehicles, and invoices.
- Clear role labels and action wording.
- Maps and tracking panels that are easy to scan.
- Status colors that are consistent across shipment, vehicle, invoice, and driver states.
- Simple mobile-friendly layouts for driver and warehouse screens.

## Submission Notes

- `PROJECT_PLANNING.md` gives the full college-project plan and acceptance criteria.
- `PROJECT_ARCHITECTURE.md` explains architecture, API routes, database tables, and file paths.
- Some screens use rich frontend demo data while backend integration is expanded.
