import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import './styles/global.css';

import LoginPage from './pages/auth/LoginPage';

import CustomerDashboard from './pages/customer/CustomerDashboard';
import BookShipmentPage from './pages/customer/BookShipmentPage';
import TrackShipmentPage from './pages/customer/TrackShipmentPage';
import MyShipmentsPage from './pages/customer/MyShipmentsPage';
import InvoicesPage from './pages/customer/InvoicesPage';

import FleetDashboard from './pages/fleet/FleetDashboard';
import VehicleManagementPage from './pages/fleet/VehicleManagementPage';
import DriverManagementPage from './pages/fleet/DriverManagementPage';
import LiveTrackingPage from './pages/fleet/LiveTrackingPage';
import RoutePlanningPage from './pages/fleet/RoutePlanningPage';
import MaintenancePage from './pages/fleet/MaintenancePage';
import FuelLogsPage from './pages/fleet/FuelLogsPage';

import DriverDashboard from './pages/driver/DriverDashboard';
import InspectionPage from './pages/driver/InspectionPage';
import PODPage from './pages/driver/PODPage';

import WarehouseDashboard from './pages/warehouse/WarehouseDashboard';
import AnalyticsDashboard from './pages/analytics/AnalyticsDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import GoogleMapEmbed from './components/GoogleMapEmbed';

import { mockShipments, mockTickets } from './data/mockData';

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (roles && user && !roles.includes(user.role)) {
    const roleRoutes: Record<string, string> = {
      customer: '/customer',
      driver: '/driver',
      fleet_manager: '/fleet',
      warehouse: '/warehouse',
      admin: '/admin',
    };
    return <Navigate to={roleRoutes[user.role] || '/login'} replace />;
  }

  return <Layout>{children}</Layout>;
};

const RoleRedirect: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const routes: Record<string, string> = {
    customer: '/customer',
    driver: '/driver',
    fleet_manager: '/fleet',
    warehouse: '/warehouse',
    admin: '/admin',
  };

  return <Navigate to={routes[user!.role] || '/login'} replace />;
};

const statusLabel = (status: string) => status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

const workflowItems = [
  ['Intake', 'Customer booking and pickup window captured'],
  ['Assign', 'Fleet manager selects vehicle and driver'],
  ['Move', 'Warehouse loads packages and route starts'],
  ['Close', 'Delivery proof and invoice are completed'],
];

const logisticsFeatures = [
  { to: '/customer/book', title: 'Book Shipment', role: 'Customer', detail: 'Pickup, delivery, cargo, vehicle type, add-on services, pricing, and confirmation workflow.' },
  { to: '/customer/track', title: 'Track Shipment', role: 'Customer', detail: 'Tracking number lookup, status timeline, route visibility, ETA, and shipment metadata.' },
  { to: '/customer/shipments', title: 'My Shipments', role: 'Customer', detail: 'Searchable customer shipment list with status and priority filters.' },
  { to: '/customer/invoices', title: 'Invoices', role: 'Customer', detail: 'Invoice totals, payment state, GST line items, and invoice detail preview.' },
  { to: '/customer/tickets', title: 'Support Tickets', role: 'Customer Support', detail: 'Customer issue tracking, ticket priority, conversation thread, and reply box.' },
  { to: '/fleet/vehicles', title: 'Vehicle Management', role: 'Fleet Manager', detail: 'Fleet roster, documents, telemetry, maintenance score, fuel level, and vehicle details.' },
  { to: '/fleet/drivers', title: 'Driver Management', role: 'Fleet Manager', detail: 'Driver profiles, ratings, assigned vehicles, trips, salary, violations, and performance.' },
  { to: '/fleet/tracking', title: 'Live Tracking', role: 'Fleet Manager', detail: 'Live vehicle status, GPS-style telemetry, active and idle vehicle panels.' },
  { to: '/fleet/routes', title: 'Route Planning', role: 'Fleet Manager', detail: 'Route constraints, vehicle and driver assignment, optimization choices, and route suggestions.' },
  { to: '/fleet/maintenance', title: 'Maintenance', role: 'Fleet Manager', detail: 'Preventive maintenance, scheduled tasks, costs, overdue work, and completion tracking.' },
  { to: '/fleet/fuel', title: 'Fuel Logs', role: 'Fleet Manager / Driver', detail: 'Fuel station, litres, price, odometer, total cost, and verification workflow.' },
  { to: '/driver', title: 'Driver Dashboard', role: 'Driver', detail: 'Assigned trip, active vehicle, current job, delivery actions, and driver task queue.' },
  { to: '/driver/inspection', title: 'Pre-Trip Inspection', role: 'Driver', detail: 'Pass, warning, fail, and pending checks before route start.' },
  { to: '/driver/pod', title: 'Proof of Delivery', role: 'Driver', detail: 'Photo proof, signature capture, GPS confirmation, receiver name, and delivery close.' },
  { to: '/warehouse', title: 'Warehouse Dashboard', role: 'Warehouse Staff', detail: 'Package scanning, stored/loaded package lists, loading docks, and loading confirmation.' },
  { to: '/admin', title: 'Admin Control Panel', role: 'Admin', detail: 'User governance, audit logs, settings, system controls, and admin-level monitoring.' },
  { to: '/admin/analytics', title: 'Analytics Studio', role: 'Admin / Manager', detail: 'Revenue, trips, fuel, driver score, emissions, and logistics KPI analytics.' },
];

const FeatureGuidePage: React.FC = () => (
  <div>
    <div className="page-header">
      <div className="page-header-left">
        <h1>Internal Feature Guide</h1>
        <p>Open every dedicated Logistics and Fleet Tracking module from one detailed page.</p>
      </div>
    </div>
    <div className="workflow-overview">
      {workflowItems.map(([title, text], index) => (
        <div key={title} className="workflow-card">
          <span>{index + 1}</span>
          <strong>{title}</strong>
          <p>{text}</p>
        </div>
      ))}
    </div>
    <div className="feature-directory">
      {logisticsFeatures.map((feature) => (
        <article className="feature-card" key={feature.to}>
          <div>
            <span>{feature.role}</span>
            <h3>{feature.title}</h3>
            <p>{feature.detail}</p>
          </div>
          <a className="btn btn-primary btn-sm" href={feature.to}>Open Page</a>
        </article>
      ))}
    </div>
  </div>
);

const FleetShipmentsPage: React.FC = () => (
  <div>
    <div className="page-header">
      <div className="page-header-left">
        <h1>All Shipments</h1>
        <p>View active orders, delivery promises, priority work, and customer routes.</p>
      </div>
    </div>

    <div className="workflow-overview">
      {workflowItems.map(([title, text], index) => (
        <div key={title} className="workflow-card">
          <span>{index + 1}</span>
          <strong>{title}</strong>
          <p>{text}</p>
        </div>
      ))}
    </div>

    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Tracking #</th>
            <th>Customer</th>
            <th>Route</th>
            <th>Status</th>
            <th>Priority</th>
            <th>ETA</th>
          </tr>
        </thead>
        <tbody>
          {mockShipments.map((shipment) => (
            <tr key={shipment.id}>
              <td style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem', color: 'var(--brand-primary)' }}>
                {shipment.trackingNumber}
              </td>
              <td>{shipment.customerName}</td>
              <td>{shipment.pickup.city} to {shipment.delivery.city}</td>
              <td><span className="badge badge-info">{statusLabel(shipment.status)}</span></td>
              <td>
                <span className={`badge ${shipment.priority === 'critical' ? 'badge-danger' : shipment.priority === 'express' ? 'badge-warning' : 'badge-secondary'}`}>
                  {shipment.priority}
                </span>
              </td>
              <td style={{ fontSize: '0.8rem' }}>{new Date(shipment.estimatedDelivery).toLocaleDateString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const SupportTicketsPage: React.FC = () => (
  <div>
    <div className="page-header">
      <div className="page-header-left">
        <h1>Support Tickets</h1>
        <p>Manage customer service requests with clear ownership and next replies.</p>
      </div>
    </div>
    {mockTickets.map((ticket) => (
      <div key={ticket.id} className="card support-ticket">
        <div className="support-ticket-head">
          <div>
            <div className="mono-id">{ticket.ticketNumber}</div>
            <div style={{ fontWeight: 700, marginTop: 4 }}>{ticket.subject}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${ticket.status === 'open' ? 'badge-danger' : ticket.status === 'in_progress' ? 'badge-warning' : 'badge-success'}`}>
              {ticket.status.replace('_', ' ')}
            </span>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{ticket.priority} priority</div>
          </div>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 12 }}>{ticket.description}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ticket.messages.map((message, index) => (
            <div key={index} className="ticket-message">
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                {message.sender} - {new Date(message.timestamp).toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.875rem' }}>{message.message}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <input className="form-input" placeholder="Type a reply..." style={{ flex: 1 }} />
          <button className="btn btn-primary btn-sm">Send</button>
        </div>
      </div>
    ))}
  </div>
);

const DriverTripPage: React.FC = () => (
  <div>
    <div className="page-header">
      <div className="page-header-left">
        <h1>Current Trip</h1>
        <p>Navigation, route progress, fuel, speed, and ETA for the active delivery.</p>
      </div>
    </div>
    <div className="card">
      <div style={{ height: 300, marginBottom: 16 }}>
        <GoogleMapEmbed title="Mumbai to Delhi Route" origin="Mumbai, Maharashtra" destination="Delhi, Delhi" />
      </div>
      <div className="stats-row">
        <div className="stat-item"><div className="stat-value">68</div><div className="stat-label">km/h</div></div>
        <div className="stat-item"><div className="stat-value">8h</div><div className="stat-label">ETA</div></div>
        <div className="stat-item"><div className="stat-value">72%</div><div className="stat-label">Fuel</div></div>
        <div className="stat-item"><div className="stat-value">750</div><div className="stat-label">km left</div></div>
      </div>
    </div>
  </div>
);

const DriverFuelEntryPage: React.FC = () => (
  <div>
    <div className="page-header">
      <div className="page-header-left">
        <h1>Add Fuel Entry</h1>
        <p>Log station, litres, rate, odometer, and receipt proof.</p>
      </div>
    </div>
    <div className="card" style={{ maxWidth: 480 }}>
      {[
        { label: 'Fuel Station Name', type: 'text', placeholder: 'HP Petrol Pump, Surat' },
        { label: 'Quantity (Litres)', type: 'number', placeholder: '80' },
        { label: 'Price per Litre (INR)', type: 'number', placeholder: '94.5' },
        { label: 'Current Odometer (km)', type: 'number', placeholder: '85000' },
      ].map((field) => (
        <div key={field.label} className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">{field.label}</label>
          <input type={field.type} className="form-input" placeholder={field.placeholder} />
        </div>
      ))}
      <button className="btn btn-primary" style={{ width: '100%' }}>Upload Receipt & Save</button>
    </div>
  </div>
);

const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/" element={<RoleRedirect />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/features" element={<ProtectedRoute><FeatureGuidePage /></ProtectedRoute>} />

    <Route path="/customer" element={<ProtectedRoute roles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
    <Route path="/customer/book" element={<ProtectedRoute roles={['customer']}><BookShipmentPage /></ProtectedRoute>} />
    <Route path="/customer/track" element={<ProtectedRoute roles={['customer']}><TrackShipmentPage /></ProtectedRoute>} />
    <Route path="/customer/shipments" element={<ProtectedRoute roles={['customer']}><MyShipmentsPage /></ProtectedRoute>} />
    <Route path="/customer/invoices" element={<ProtectedRoute roles={['customer']}><InvoicesPage /></ProtectedRoute>} />
    <Route path="/customer/tickets" element={<ProtectedRoute roles={['customer']}><SupportTicketsPage /></ProtectedRoute>} />

    <Route path="/fleet" element={<ProtectedRoute roles={['fleet_manager', 'admin']}><FleetDashboard /></ProtectedRoute>} />
    <Route path="/fleet/vehicles" element={<ProtectedRoute roles={['fleet_manager', 'admin']}><VehicleManagementPage /></ProtectedRoute>} />
    <Route path="/fleet/drivers" element={<ProtectedRoute roles={['fleet_manager', 'admin']}><DriverManagementPage /></ProtectedRoute>} />
    <Route path="/fleet/tracking" element={<ProtectedRoute roles={['fleet_manager', 'admin']}><LiveTrackingPage /></ProtectedRoute>} />
    <Route path="/fleet/routes" element={<ProtectedRoute roles={['fleet_manager', 'admin']}><RoutePlanningPage /></ProtectedRoute>} />
    <Route path="/fleet/maintenance" element={<ProtectedRoute roles={['fleet_manager', 'admin']}><MaintenancePage /></ProtectedRoute>} />
    <Route path="/fleet/fuel" element={<ProtectedRoute roles={['fleet_manager', 'admin']}><FuelLogsPage /></ProtectedRoute>} />
    <Route path="/fleet/shipments" element={<ProtectedRoute roles={['fleet_manager', 'admin']}><FleetShipmentsPage /></ProtectedRoute>} />

    <Route path="/driver" element={<ProtectedRoute roles={['driver']}><DriverDashboard /></ProtectedRoute>} />
    <Route path="/driver/trip" element={<ProtectedRoute roles={['driver']}><DriverTripPage /></ProtectedRoute>} />
    <Route path="/driver/inspection" element={<ProtectedRoute roles={['driver', 'fleet_manager']}><InspectionPage /></ProtectedRoute>} />
    <Route path="/driver/pod" element={<ProtectedRoute roles={['driver']}><PODPage /></ProtectedRoute>} />
    <Route path="/driver/fuel" element={<ProtectedRoute roles={['driver']}><DriverFuelEntryPage /></ProtectedRoute>} />

    <Route path="/warehouse" element={<ProtectedRoute roles={['warehouse', 'admin']}><WarehouseDashboard /></ProtectedRoute>} />
    <Route path="/warehouse/docks" element={<ProtectedRoute roles={['warehouse', 'admin']}><WarehouseDashboard /></ProtectedRoute>} />
    <Route path="/warehouse/packages" element={<ProtectedRoute roles={['warehouse', 'admin']}><WarehouseDashboard /></ProtectedRoute>} />
    <Route path="/warehouse/scan" element={<ProtectedRoute roles={['warehouse', 'admin']}><WarehouseDashboard /></ProtectedRoute>} />

    <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/fleet" element={<ProtectedRoute roles={['admin']}><FleetDashboard /></ProtectedRoute>} />
    <Route path="/admin/shipments" element={<ProtectedRoute roles={['admin']}><FleetShipmentsPage /></ProtectedRoute>} />
    <Route path="/admin/analytics" element={<ProtectedRoute roles={['admin']}><AnalyticsDashboard /></ProtectedRoute>} />
    <Route path="/admin/audit" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App: React.FC = () => (
  <BrowserRouter>
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
