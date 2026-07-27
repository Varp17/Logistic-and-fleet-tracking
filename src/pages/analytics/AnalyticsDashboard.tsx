import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import { mockKPIData, mockDailyRevenue, mockDailyTrips, mockFuelTrend } from '../../data/mockData';
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];

const shipmentStatusData = [
  { name: 'Delivered', value: 1247, color: '#10b981' },
  { name: 'In Transit', value: 87, color: '#3b82f6' },
  { name: 'Pending', value: 34, color: '#f59e0b' },
  { name: 'Delayed', value: 12, color: '#ef4444' },
  { name: 'Returned', value: 8, color: '#8b5cf6' },
];

const vehicleTypeData = [
  { name: 'Truck', trips: 312, revenue: 2100000 },
  { name: 'Van', trips: 445, revenue: 890000 },
  { name: 'Container', trips: 89, revenue: 1560000 },
  { name: 'Refrigerated', trips: 67, revenue: 780000 },
  { name: 'Bike', trips: 334, revenue: 168000 },
];

const driverPerformance = [
  { driver: 'Rajesh K.', score: 95, trips: 201, rating: 4.9, fuel: 78 },
  { driver: 'Mohan D.', score: 91, trips: 145, rating: 4.5, fuel: 94 },
  { driver: 'Vikram S.', score: 88, trips: 342, rating: 4.7, fuel: 85 },
  { driver: 'Suresh P.', score: 82, trips: 87, rating: 4.4, fuel: 90 },
  { driver: 'Anil Y.', score: 76, trips: 256, rating: 4.2, fuel: 72 },
];

const radarData = [
  { subject: 'Delivery Rate', A: 94, fullMark: 100 },
  { subject: 'Fleet Util.', A: 76, fullMark: 100 },
  { subject: 'Fuel Eff.', A: 82, fullMark: 100 },
  { subject: 'Customer Sat.', A: 86, fullMark: 100 },
  { subject: 'On-Time %', A: 91, fullMark: 100 },
  { subject: 'Driver Score', A: 88, fullMark: 100 },
];

const monthlyRevenueCost = [
  { month: 'Jan', revenue: 3200000, cost: 1800000 },
  { month: 'Feb', revenue: 3800000, cost: 2100000 },
  { month: 'Mar', revenue: 4200000, cost: 2300000 },
  { month: 'Apr', revenue: 3900000, cost: 2000000 },
  { month: 'May', revenue: 4500000, cost: 2400000 },
  { month: 'Jun', revenue: 4850000, cost: 2600000 },
  { month: 'Jul', revenue: 5100000, cost: 2750000 },
];

const AnalyticsDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const kpi = mockKPIData;

  const tabs = ['overview', 'fleet', 'drivers', 'financial', 'customers', 'sustainability'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: 8, padding: '10px 14px', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
        {payload.map((p: any) => (
          <div key={p.name} style={{ fontSize: '0.875rem', color: p.color, fontWeight: 600 }}>
            {p.name}: {typeof p.value === 'number' && p.value > 10000 ? `₹${(p.value / 100000).toFixed(1)}L` : p.value}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Analytics Dashboard</h1><p>Comprehensive KPI reporting across all operations.</p></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select className="form-select" style={{ width: 'auto' }}>
            <option>Last 30 Days</option><option>This Month</option><option>Last Quarter</option><option>This Year</option>
          </select>
          <button className="btn btn-outline">📊 Export Report</button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tabs">
        {tabs.map(t => (
          <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="animate-fade-in">
          {/* Top KPIs */}
          <div className="kpi-grid" style={{ marginBottom: 20 }}>
            {[
              { label: 'Total Revenue', value: `₹${(kpi.totalRevenue / 100000).toFixed(1)}L`, up: true, change: '+18%', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
              { label: 'Delivery Success Rate', value: `${kpi.deliverySuccessRate}%`, up: true, change: '+2.1%', color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
              { label: 'Fleet Utilization', value: `${kpi.fleetUtilization}%`, up: false, change: '-3%', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
              { label: 'Customer Satisfaction', value: `★ ${kpi.customerSatisfaction}`, up: true, change: '+0.2', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
              { label: 'Fuel Cost', value: `₹${(kpi.fuelCost / 100000).toFixed(1)}L`, up: false, change: '+5%', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
              { label: 'Avg Delivery Time', value: `${kpi.avgDeliveryTime}h`, up: true, change: '-1.2h', color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
            ].map((k, i) => (
              <div className="kpi-card" key={i}>
                <div className="kpi-icon" style={{ background: k.bg }}>
                  {k.up ? <TrendingUp size={20} style={{ color: k.color }} /> : <TrendingDown size={20} style={{ color: k.color }} />}
                </div>
                <div><div className="kpi-label">{k.label}</div><div className="kpi-value" style={{ fontSize: '1.4rem' }}>{k.value}</div></div>
                <div className={`kpi-change ${k.up ? 'up' : 'down'}`}>{k.change} this month</div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid-2" style={{ marginBottom: 20 }}>
            <div className="card">
              <div className="card-header"><div className="card-title">Revenue vs Costs (2024)</div></div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={monthlyRevenueCost} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rev2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="cost" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} /><stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                  <XAxis dataKey="month" tick={{ fill: '#5c6a8a', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#5c6a8a', fontSize: 10 }} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#94a3c8' }} />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={2} fill="url(#rev2)" />
                  <Area type="monotone" dataKey="cost" name="Cost" stroke="#ef4444" strokeWidth={2} fill="url(#cost)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <div className="card-header"><div className="card-title">Shipment Status Breakdown</div></div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <ResponsiveContainer width="55%" height={200}>
                  <PieChart>
                    <Pie data={shipmentStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                      {shipmentStatusData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  {shipmentStatusData.map((d, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', flex: 1 }}>{d.name}</span>
                      <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Radar + Vehicle Performance */}
          <div className="grid-2">
            <div className="card">
              <div className="card-header"><div className="card-title">Operational Excellence Score</div></div>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(99,102,241,0.2)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#5c6a8a', fontSize: 10 }} />
                  <Radar dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: 8 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <div className="card-header"><div className="card-title">Revenue by Vehicle Type</div></div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={vehicleTypeData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                  <XAxis dataKey="name" tick={{ fill: '#5c6a8a', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#5c6a8a', fontSize: 10 }} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="revenue" name="Revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'fleet' && (
        <div className="animate-fade-in">
          <div className="kpi-grid" style={{ marginBottom: 20 }}>
            {[
              { label: 'Fleet Utilization', value: `${kpi.fleetUtilization}%` }, { label: 'Vehicle Availability', value: `${kpi.vehicleAvailability}%` },
              { label: 'Active Trips', value: kpi.activeTrips }, { label: 'Completed Trips', value: kpi.completedTrips.toLocaleString() },
            ].map((k, i) => <div className="kpi-card" key={i}><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>)}
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Fuel Consumption Trend</div></div>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={mockFuelTrend} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="date" tick={{ fill: '#5c6a8a', fontSize: 10 }} />
                <YAxis tick={{ fill: '#5c6a8a', fontSize: 10 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: 8 }} formatter={(v: number) => [`₹${v.toLocaleString()}`, 'Fuel Cost']} />
                <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'drivers' && (
        <div className="animate-fade-in">
          <div className="card">
            <div className="card-header"><div className="card-title">Driver Performance Leaderboard</div></div>
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table className="table">
                <thead><tr><th>Rank</th><th>Driver</th><th>Driving Score</th><th>Trips</th><th>Rating</th><th>Fuel Efficiency</th></tr></thead>
                <tbody>
                  {driverPerformance.map((d, i) => (
                    <tr key={i}>
                      <td><span style={{ fontWeight: 800, color: i === 0 ? '#f59e0b' : i === 1 ? '#94a3c8' : i === 2 ? '#cd7f32' : 'var(--text-muted)' }}>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</span></td>
                      <td style={{ fontWeight: 600 }}>{d.driver}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-bar-wrap" style={{ flex: 1, height: 8 }}>
                            <div className="progress-bar" style={{ width: `${d.score}%`, background: d.score > 90 ? 'var(--brand-success)' : 'var(--brand-warning)' }} />
                          </div>
                          <span style={{ fontWeight: 700 }}>{d.score}</span>
                        </div>
                      </td>
                      <td>{d.trips}</td>
                      <td><span style={{ color: 'var(--brand-warning)' }}>★</span> {d.rating}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-bar-wrap" style={{ flex: 1, height: 8 }}>
                            <div className="progress-bar" style={{ width: `${d.fuel}%`, background: 'var(--brand-success)' }} />
                          </div>
                          <span style={{ fontWeight: 700 }}>{d.fuel}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'financial' && (
        <div className="animate-fade-in">
          <div className="kpi-grid" style={{ marginBottom: 20 }}>
            {[
              { label: 'Total Revenue', value: `₹${(kpi.totalRevenue / 100000).toFixed(1)}L` },
              { label: 'Fuel Cost', value: `₹${(kpi.fuelCost / 100000).toFixed(1)}L` },
              { label: 'Maintenance Cost', value: `₹${(kpi.maintenanceCost / 100000).toFixed(1)}L` },
              { label: 'Profit', value: `₹${((kpi.totalRevenue - kpi.fuelCost - kpi.maintenanceCost) / 100000).toFixed(1)}L` },
            ].map((k, i) => <div className="kpi-card" key={i}><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>)}
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Revenue vs Fuel vs Maintenance</div></div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyRevenueCost} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="month" tick={{ fill: '#5c6a8a', fontSize: 10 }} />
                <YAxis tick={{ fill: '#5c6a8a', fontSize: 10 }} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#94a3c8' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" name="Cost" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="animate-fade-in">
          <div className="kpi-grid" style={{ marginBottom: 20 }}>
            {[
              { label: 'New Customers (Jul)', value: kpi.newCustomers },
              { label: 'Customer Satisfaction', value: `${kpi.customerSatisfaction}/5` },
              { label: 'NPS Score', value: kpi.nps },
              { label: 'Delayed Shipments', value: kpi.delayedShipments },
            ].map((k, i) => <div className="kpi-card" key={i}><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>)}
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Daily Trip Volume</div></div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={mockDailyTrips} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <defs><linearGradient id="trips" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="date" tick={{ fill: '#5c6a8a', fontSize: 10 }} />
                <YAxis tick={{ fill: '#5c6a8a', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: 8 }} formatter={(v: number) => [v, 'Trips']} />
                <Area type="monotone" dataKey="value" name="Trips" stroke="#6366f1" strokeWidth={2} fill="url(#trips)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'sustainability' && (
        <div className="animate-fade-in">
          <div className="kpi-grid" style={{ marginBottom: 20 }}>
            {[
              { label: 'Carbon Emissions (kg)', value: kpi.carbonEmissions.toLocaleString(), color: '#ef4444' },
              { label: 'Fuel Consumed (L)', value: '72,340', color: '#f59e0b' },
              { label: 'Empty Miles', value: '12.4%', color: '#6366f1' },
              { label: 'Vehicle Utilization', value: `${kpi.vehicleAvailability}%`, color: '#10b981' },
            ].map((k, i) => <div className="kpi-card" key={i}><div className="kpi-label">{k.label}</div><div className="kpi-value" style={{ color: k.color }}>{k.value}</div></div>)}
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">🌱 Sustainability Metrics</div></div>
            <div className="alert alert-info" style={{ marginBottom: 16 }}>
              <BarChart3 size={16} /> Your fleet has reduced emissions by 8% compared to last quarter through route optimization.
            </div>
            {[
              { label: 'CO₂ Emissions Reduction', target: 20, current: 8, unit: '%' },
              { label: 'Fuel Efficiency Improvement', target: 15, current: 11, unit: '%' },
              { label: 'Electric Vehicle Adoption', target: 25, current: 0, unit: '%' },
              { label: 'Empty Mile Reduction', target: 10, current: 5.2, unit: '%' },
            ].map(m => (
              <div key={m.label} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{m.label}</span>
                  <span style={{ fontWeight: 600 }}>{m.current}{m.unit} / {m.target}{m.unit} target</span>
                </div>
                <div className="progress-bar-wrap">
                  <div className="progress-bar" style={{ width: `${(m.current / m.target) * 100}%`, background: m.current >= m.target ? 'var(--brand-success)' : 'var(--brand-primary)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
