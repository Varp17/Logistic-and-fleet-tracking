import React, { useEffect, useState } from 'react';
import { MapPin, Clock, Package, CheckCircle, Phone, AlertTriangle, Navigation, Fuel, Radio } from 'lucide-react';
import { mockShipments, mockVehicles, mockDrivers } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import LiveAnomalyPanel from '../../components/LiveAnomalyPanel';
import { createOperationalAnomalies, getLiveRouteAnomalies, type LiveAnomaly } from '../../services/anomalyService';

const DriverDashboard: React.FC = () => {
  const { user } = useAuth();
  const driver = mockDrivers.find(d => d.email === user?.email) || mockDrivers[0];
  const vehicle = driver.assignedVehicleId ? mockVehicles.find(v => v.id === driver.assignedVehicleId) : null;
  const activeShipment = driver.status === 'on_trip' ? mockShipments.find(s => s.driverId === driver.id) : null;
  const [tripStarted, setTripStarted] = useState(driver.status === 'on_trip');
  const [anomalies, setAnomalies] = useState<LiveAnomaly[]>(() => createOperationalAnomalies().slice(0, 2));

  useEffect(() => {
    getLiveRouteAnomalies(activeShipment ? [activeShipment] : mockShipments).then(setAnomalies);
  }, [activeShipment]);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Driver App</h1>
          <p>Welcome, {driver.name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <span className={`badge ${driver.status === 'on_trip' ? 'badge-info' : driver.status === 'available' ? 'badge-success' : 'badge-secondary'}`} style={{ fontSize: '0.875rem', padding: '6px 14px' }}>
          {driver.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      {/* Driver Stats */}
      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Rating', value: `★ ${driver.rating}`, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Driving Score', value: driver.drivingScore, color: driver.drivingScore > 85 ? '#10b981' : '#f59e0b', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Trips This Month', value: driver.tripsThisMonth, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'Total KM', value: `${(driver.totalKm / 1000).toFixed(0)}K`, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
        ].map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-icon" style={{ background: k.bg, width: 44, height: 44, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: k.color, fontWeight: 800, fontSize: '1.1rem' }}>{k.value}</span>
            </div>
            <div><div className="kpi-label">{k.label}</div></div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Current Assignment */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {vehicle && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 14 }}>Assigned Vehicle</div>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: '2.5rem' }}>{vehicle.type === 'refrigerated' ? '❄️' : '🚛'}</div>
                <div>
                  <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '1.1rem' }}>{vehicle.registrationNumber}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{vehicle.brand} {vehicle.model}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                {[
                  { label: '⛽ Fuel Level', value: `${vehicle.fuelLevel}%`, warn: vehicle.fuelLevel < 30 },
                  { label: '⚡ Engine', value: vehicle.engineStatus },
                  { label: '📏 Odometer', value: `${vehicle.odometer.toLocaleString()} km`, warn: false },
                  { label: '🏥 Health', value: `${vehicle.maintenanceScore}%`, warn: vehicle.maintenanceScore < 70 },
                ].map(s => (
                  <div key={s.label} style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', padding: '10px' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.label}</div>
                    <div style={{ fontWeight: 700, color: s.warn ? 'var(--brand-warning)' : 'var(--text-primary)' }}>{s.value}</div>
                  </div>
                ))}
              </div>
              {vehicle.fuelLevel < 30 && (
                <div className="alert alert-warning" style={{ fontSize: '0.8rem' }}>
                  <Fuel size={14} /> Low fuel! Refuel before departure.
                </div>
              )}
            </div>
          )}

          {/* SOS & Actions */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>Quick Actions</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: '🔍 Pre-Trip Inspection', to: '/driver/inspection', variant: 'outline' },
                { label: '⛽ Add Fuel Entry', to: '/driver/fuel', variant: 'outline' },
                { label: '📸 Upload POD', to: '/driver/pod', variant: 'outline' },
                { label: '💬 Call Manager', to: '#', variant: 'outline' },
              ].map(a => (
                <button key={a.label} className={`btn btn-${a.variant}`} style={{ fontSize: '0.8rem', justifyContent: 'center', height: 44 }}>{a.label}</button>
              ))}
            </div>
            <button className="btn btn-danger" style={{ width: '100%', marginTop: 10, height: 48, fontSize: '1rem', letterSpacing: '0.05em' }}>
              🆘 Emergency SOS
            </button>
          </div>
        </div>

        {/* Active Trip */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {activeShipment ? (
            <div className="card" style={{ border: '1px solid rgba(59,130,246,0.3)', background: 'rgba(59,130,246,0.04)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div className="card-title">🚛 Active Trip</div>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--brand-primary)' }}>{activeShipment.trackingNumber}</div>
                </div>
                <span className="live-indicator"><span className="live-dot" /> Live</span>
              </div>

              {/* Route */}
              <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: 14 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', border: '2px solid #10b981' }} />
                    <div style={{ width: 2, height: 40, background: 'linear-gradient(to bottom, #10b981, #6366f1)' }} />
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', border: '2px solid #ef4444' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>FROM</div>
                      <div style={{ fontWeight: 600 }}>{activeShipment.pickup.city}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{activeShipment.pickup.street}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>TO</div>
                      <div style={{ fontWeight: 600 }}>{activeShipment.delivery.city}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{activeShipment.delivery.street}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14, fontSize: '0.8rem' }}>
                <div style={{ background: 'var(--bg-elevated)', padding: '8px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Cargo</div>
                  <div style={{ fontWeight: 600 }}>{activeShipment.cargo.weight}kg</div>
                </div>
                <div style={{ background: 'var(--bg-elevated)', padding: '8px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>ETA</div>
                  <div style={{ fontWeight: 600, fontSize: '0.75rem' }}>{new Date(activeShipment.estimatedDelivery).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</div>
                </div>
                <div style={{ background: 'var(--bg-elevated)', padding: '8px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Priority</div>
                  <div style={{ fontWeight: 600, color: activeShipment.priority === 'critical' ? 'var(--brand-danger)' : activeShipment.priority === 'express' ? 'var(--brand-warning)' : 'var(--text-primary)' }}>{activeShipment.priority}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-danger btn-sm" style={{ flex: 1 }}>⚠️ Report Issue</button>
                <button className="btn btn-success btn-sm" style={{ flex: 1 }}>✓ Mark Delivered</button>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="empty-state">
                <Package size={40} style={{ opacity: 0.3 }} />
                <h3>No Active Trip</h3>
                <p>You have no assigned trips right now.</p>
              </div>
            </div>
          )}

          {/* Today's Schedule */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>Today's Checklist</div>
            {[
              { label: 'Vehicle Inspection', done: true, time: '08:00' },
              { label: 'Pre-trip documents check', done: true, time: '08:30' },
              { label: 'Fuel topped up', done: false, time: '09:00' },
              { label: 'Cargo loaded', done: activeShipment?.status === 'in_transit', time: '09:30' },
              { label: 'Trip started', done: tripStarted, time: '10:00' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', background: item.done ? 'rgba(16,185,129,0.2)' : 'var(--bg-elevated)', border: `2px solid ${item.done ? '#10b981' : 'var(--border-default)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {item.done && <CheckCircle size={12} color="#10b981" />}
                </div>
                <span style={{ flex: 1, fontSize: '0.875rem', color: item.done ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: item.done ? 'line-through' : 'none' }}>{item.label}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.time}</span>
              </div>
            ))}
          </div>

          <LiveAnomalyPanel anomalies={anomalies} title="Driver Trip Risk" />
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
