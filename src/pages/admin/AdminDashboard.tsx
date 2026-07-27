import React, { useState } from 'react';
import {
  Users, Truck, Package, BarChart3, Shield, Settings, Plus, Search,
  Edit, Trash2, Eye, CheckCircle, XCircle, AlertTriangle, Clock
} from 'lucide-react';
import { mockUsers, mockVehicles, mockShipments } from '../../data/mockData';
import { getRoleColor } from '../../context/AuthContext';
import type { UserRole } from '../../types';

const AUDIT_LOGS = [
  { action: 'User Login', user: 'admin@demo.com', role: 'admin', resource: 'Auth', timestamp: '2024-07-21T14:05:00Z', status: 'success' },
  { action: 'Shipment Approved', user: 'fleet@demo.com', role: 'fleet_manager', resource: 'S001', timestamp: '2024-07-21T13:45:00Z', status: 'success' },
  { action: 'Vehicle Updated', user: 'fleet@demo.com', role: 'fleet_manager', resource: 'MH-12-AB-1234', timestamp: '2024-07-21T13:30:00Z', status: 'success' },
  { action: 'Driver Assigned', user: 'fleet@demo.com', role: 'fleet_manager', resource: 'S001', timestamp: '2024-07-21T12:00:00Z', status: 'success' },
  { action: 'Failed Login', user: 'unknown@attacker.com', role: '-', resource: 'Auth', timestamp: '2024-07-21T11:22:00Z', status: 'error' },
  { action: 'Invoice Generated', user: 'admin@demo.com', role: 'admin', resource: 'INV-0234', timestamp: '2024-07-21T10:00:00Z', status: 'success' },
  { action: 'Package Scanned', user: 'warehouse@demo.com', role: 'warehouse', resource: 'PKG-001', timestamp: '2024-07-21T09:30:00Z', status: 'success' },
];

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('users');

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Admin Control Panel</h1><p>System administration, user management, and audit logs.</p></div>
        <span className="badge badge-danger" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>🔐 Admin Only</span>
      </div>

      {/* System KPIs */}
      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Users', value: mockUsers.length, icon: <Users size={20} />, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'Total Vehicles', value: mockVehicles.length, icon: <Truck size={20} />, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
          { label: 'Total Shipments', value: mockShipments.length, icon: <Package size={20} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'System Uptime', value: '99.9%', icon: <CheckCircle size={20} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
        ].map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-icon" style={{ background: k.bg }}><span style={{ color: k.color }}>{k.icon}</span></div>
            <div><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'users', label: '👥 Users' },
          { id: 'audit', label: '📋 Audit Logs' },
          { id: 'settings', label: '⚙️ Settings' },
        ].map(t => (
          <button key={t.id} className={`tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="animate-fade-in">
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search users..." />
            </div>
            <button className="btn btn-primary"><Plus size={16} /> Add User</button>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Company</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {mockUsers.map(u => {
                  const roleColor = getRoleColor(u.role as UserRole);
                  return (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: '50%', background: `${roleColor}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.875rem', color: roleColor, flexShrink: 0 }}>{u.name.charAt(0)}</div>
                          <span style={{ fontWeight: 600 }}>{u.name}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>{u.email}</td>
                      <td>
                        <span className="badge" style={{ background: `${roleColor}18`, color: roleColor, border: `1px solid ${roleColor}30`, fontSize: '0.7rem' }}>
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>{u.company || '—'}</td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-success' : 'badge-secondary'}`}>{u.isActive ? 'Active' : 'Inactive'}</span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.createdAt}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-outline btn-sm btn-icon"><Eye size={13} /></button>
                          <button className="btn btn-outline btn-sm btn-icon"><Edit size={13} /></button>
                          <button className="btn btn-outline btn-sm btn-icon" style={{ color: 'var(--brand-danger)', borderColor: 'rgba(239,68,68,0.2)' }}><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Logs Tab */}
      {activeTab === 'audit' && (
        <div className="animate-fade-in">
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <div className="card-title">System Audit Trail</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <select className="form-select" style={{ width: 'auto', fontSize: '0.8rem', padding: '6px 10px' }}>
                  <option>All Actions</option><option>Logins</option><option>Shipments</option><option>Vehicles</option>
                </select>
                <button className="btn btn-outline btn-sm">📥 Export</button>
              </div>
            </div>
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table className="table">
                <thead><tr><th>Action</th><th>User</th><th>Role</th><th>Resource</th><th>Status</th><th>Timestamp</th></tr></thead>
                <tbody>
                  {AUDIT_LOGS.map((log, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{log.action}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{log.user}</td>
                      <td><span className="badge badge-secondary" style={{ fontSize: '0.68rem' }}>{log.role}</span></td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--brand-primary)' }}>{log.resource}</td>
                      <td>
                        {log.status === 'success' ? <CheckCircle size={16} color="#10b981" /> : <XCircle size={16} color="#ef4444" />}
                      </td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(log.timestamp).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="animate-fade-in">
          <div className="grid-2">
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>⚙️ System Configuration</div>
              {[
                { label: 'Company Name', value: 'FleetTrack Pro Logistics', type: 'text' },
                { label: 'GST Number', value: '27AADCB2230M1ZT', type: 'text' },
                { label: 'Default Currency', value: 'INR (₹)', type: 'select' },
                { label: 'Time Zone', value: 'Asia/Kolkata (IST)', type: 'select' },
              ].map(s => (
                <div key={s.label} className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">{s.label}</label>
                  <input className="form-input" defaultValue={s.value} />
                </div>
              ))}
              <button className="btn btn-primary">Save Configuration</button>
            </div>

            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>🔒 Security Settings</div>
              {[
                { label: 'Two-Factor Authentication', enabled: true },
                { label: 'Session Timeout (30 mins)', enabled: true },
                { label: 'IP Whitelist Enforcement', enabled: false },
                { label: 'Audit Log Retention (90 days)', enabled: true },
                { label: 'Password Complexity Rules', enabled: true },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{s.label}</span>
                  <span className={`badge ${s.enabled ? 'badge-success' : 'badge-secondary'}`}>{s.enabled ? 'Enabled' : 'Disabled'}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>🔔 Notification Settings</div>
              {[
                { label: 'Insurance Expiry Alert (90 days)', checked: true },
                { label: 'Maintenance Reminder', checked: true },
                { label: 'Fuel Low Alert (< 20%)', checked: true },
                { label: 'Delay Notifications', checked: true },
                { label: 'Driver Violation Alerts', checked: false },
              ].map(s => (
                <label key={s.label} className="form-checkbox" style={{ marginBottom: 12 }}>
                  <input type="checkbox" defaultChecked={s.checked} style={{ accentColor: 'var(--brand-primary)' }} />
                  {s.label}
                </label>
              ))}
            </div>

            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>💰 Pricing Rules</div>
              {[
                { label: 'Base Rate per km (Truck)', value: '₹15/km' },
                { label: 'Base Rate per km (Van)', value: '₹8/km' },
                { label: 'Fuel Surcharge', value: '12%' },
                { label: 'GST Rate', value: '18%' },
                { label: 'Express Delivery Premium', value: '25%' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{r.label}</span>
                  <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{r.value}</span>
                </div>
              ))}
              <button className="btn btn-outline btn-sm" style={{ marginTop: 12 }}>Edit Pricing</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
