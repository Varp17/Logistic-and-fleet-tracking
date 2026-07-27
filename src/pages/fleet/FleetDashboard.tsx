import React, { useEffect, useState } from 'react';
import {
  Truck, Users, MapPin, TrendingUp, AlertTriangle, CheckCircle,
  Wrench, Fuel, Clock, BarChart3, ArrowUpRight, Radio
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockVehicles, mockDrivers, mockShipments, mockMaintenance, mockKPIData } from '../../data/mockData';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { mockDailyRevenue, mockDailyTrips } from '../../data/mockData';
import LiveAnomalyPanel from '../../components/LiveAnomalyPanel';
import { createOperationalAnomalies, getLiveRouteAnomalies, type LiveAnomaly } from '../../services/anomalyService';

const statusColors: Record<string, string> = {
  available: '#10b981', assigned: '#6366f1', loading: '#06b6d4',
  in_transit: '#3b82f6', maintenance: '#f59e0b', out_of_service: '#ef4444',
};

const FleetDashboard: React.FC = () => {
  const navigate = useNavigate();
  const kpi = mockKPIData;
  const [anomalies, setAnomalies] = useState<LiveAnomaly[]>(() => createOperationalAnomalies());

  useEffect(() => {
    getLiveRouteAnomalies().then(setAnomalies);
  }, []);

  const vehicleStatus = Object.entries(
    mockVehicles.reduce((acc, v) => { acc[v.status] = (acc[v.status] || 0) + 1; return acc; }, {} as Record<string, number>)
  );

  const driverStatus = {
    on_trip: mockDrivers.filter(d => d.status === 'on_trip').length,
    available: mockDrivers.filter(d => d.status === 'available').length,
    off_duty: mockDrivers.filter(d => d.status === 'off_duty').length,
  };

  const overdueMaintenace = mockMaintenance.filter(m => m.status === 'overdue' || m.status === 'scheduled').length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Fleet Operations</h1>
          <p>Real-time overview of your entire fleet and operations.</p>
        </div>
        <div className="page-header-actions">
          <span className="live-indicator"><span className="live-dot" /> Live Data</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {[
          { label: 'Active Vehicles', value: mockVehicles.filter(v => v.status === 'in_transit').length, icon: <Truck size={22} />, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', sub: `of ${mockVehicles.length} total` },
          { label: 'Available Vehicles', value: mockVehicles.filter(v => v.status === 'available').length, icon: <CheckCircle size={22} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)', sub: 'ready to assign' },
          { label: 'Drivers On Trip', value: driverStatus.on_trip, icon: <Users size={22} />, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', sub: `${driverStatus.available} available` },
          { label: 'Active Trips', value: kpi.activeTrips, icon: <MapPin size={22} />, color: '#06b6d4', bg: 'rgba(6,182,212,0.1)', sub: 'across India' },
          { label: 'Delayed Shipments', value: kpi.delayedShipments, icon: <AlertTriangle size={22} />, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', sub: 'need attention' },
          { label: 'Maintenance Due', value: overdueMaintenace, icon: <Wrench size={22} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', sub: 'this week' },
          { label: "Today's Revenue", value: '₹2.1L', icon: <TrendingUp size={22} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)', sub: '+14% vs yesterday' },
          { label: 'Fleet Utilization', value: `${kpi.fleetUtilization}%`, icon: <BarChart3 size={22} />, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', sub: 'target: 85%' },
        ].map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-icon" style={{ background: k.bg }}><span style={{ color: k.color }}>{k.icon}</span></div>
            <div><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header"><div className="card-title">Daily Revenue (Jul 2024)</div></div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={mockDailyRevenue} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="date" tick={{ fill: '#5c6a8a', fontSize: 10 }} />
              <YAxis tick={{ fill: '#5c6a8a', fontSize: 10 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: 8 }} formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Daily Trips</div></div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mockDailyTrips} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="date" tick={{ fill: '#5c6a8a', fontSize: 10 }} />
              <YAxis tick={{ fill: '#5c6a8a', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: 8 }} />
              <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <LiveAnomalyPanel anomalies={anomalies} />
      </div>

      {/* Vehicle Status + Live Vehicles */}
      <div className="grid-2">
        {/* Fleet Status */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Fleet Status</div>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/fleet/vehicles')}>Manage <ArrowUpRight size={14} /></button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {vehicleStatus.map(([status, count]) => (
              <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: statusColors[status] || '#94a3c8', flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: '0.875rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{status.replace('_', ' ')}</span>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{count}</span>
                <div style={{ width: 80 }}>
                  <div className="progress-bar-wrap" style={{ height: 6 }}>
                    <div className="progress-bar" style={{ width: `${(count / mockVehicles.length) * 100}%`, background: statusColors[status] || '#94a3c8' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <hr className="divider" />

          <div className="card-title" style={{ marginBottom: 12 }}>Active Vehicles</div>
          {mockVehicles.filter(v => v.status === 'in_transit').map(v => (
            <div key={v.id} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', alignItems: 'center' }}>
              <div style={{ width: 36, height: 36, background: 'rgba(59,130,246,0.12)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🚛</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', fontFamily: 'monospace' }}>{v.registrationNumber}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{v.brand} {v.model}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--brand-info)' }}>{v.currentSpeed} km/h</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Fuel: {v.fuelLevel}%</div>
              </div>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', animation: 'blink 1.5s infinite' }} />
            </div>
          ))}
        </div>

        {/* Alerts + Drivers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Alerts */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>⚠️ Attention Required</div>
            {[
              { title: 'Insurance Expiring', desc: 'KA-05-EF-9012 insurance expires Sep 2024', type: 'danger' },
              { title: 'Maintenance Due', desc: 'MH-12-AB-1234 oil change due in 580 km', type: 'warning' },
              { title: 'Shipment Delayed', desc: 'LFT-2024-001234 running 2 hrs behind', type: 'warning' },
            ].map((a, i) => (
              <div key={i} className={`alert alert-${a.type}`} style={{ marginBottom: 8 }}>
                <AlertTriangle size={16} />
                <div>
                  <strong style={{ fontSize: '0.85rem' }}>{a.title}</strong>
                  <p style={{ color: 'inherit', fontSize: '0.8rem', margin: '2px 0 0' }}>{a.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Top Drivers */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Top Drivers</div>
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/fleet/drivers')}>All Drivers</button>
            </div>
            {mockDrivers.slice(0, 4).map(d => (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ width: 36, height: 36, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.875rem', flexShrink: 0 }}>
                  {d.name.charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{d.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{d.tripsThisMonth} trips this month</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: 'var(--brand-warning)', fontSize: '0.875rem' }}>★ {d.rating}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Score: {d.drivingScore}</div>
                </div>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.status === 'on_trip' ? '#10b981' : d.status === 'available' ? '#6366f1' : '#94a3c8' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FleetDashboard;
