import React, { useState } from 'react';
import { Plus, Search, Star, Phone, Truck, Edit, AlertTriangle } from 'lucide-react';
import { mockDrivers } from '../../data/mockData';
import type { Driver } from '../../types';

const statusColors: Record<string, string> = {
  on_trip: '#3b82f6', available: '#10b981', off_duty: '#94a3c8',
  on_leave: '#f59e0b', suspended: '#ef4444',
};

const DriverManagementPage: React.FC = () => {
  const [drivers] = useState<Driver[]>(mockDrivers);
  const [selected, setSelected] = useState<Driver | null>(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = drivers.filter(d => {
    if (filter !== 'all' && d.status !== filter) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.licenseNumber.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const statusLabel = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Driver Management</h1><p>Manage {drivers.length} drivers across your fleet.</p></div>
        <div className="page-header-actions"><button className="btn btn-primary"><Plus size={18} /> Add Driver</button></div>
      </div>

      <div className="tabs">
        {['all', 'available', 'on_trip', 'off_duty'].map(s => (
          <button key={s} className={`tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'all' ? `All (${drivers.length})` : `${statusLabel(s)} (${drivers.filter(d => d.status === s).length})`}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: 16, maxWidth: 320 }}>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search drivers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: 20 }}>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Driver</th><th>License</th><th>Experience</th><th>Rating</th><th>Driving Score</th><th>Status</th><th>Trips/Month</th><th>Salary</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(d => (
                <tr key={d.id} onClick={() => setSelected(d === selected ? null : d)} style={{ cursor: 'pointer', background: selected?.id === d.id ? 'rgba(99,102,241,0.06)' : undefined }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.875rem', flexShrink: 0 }}>{d.name.charAt(0)}</div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{d.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{d.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{d.licenseNumber}</td>
                  <td>{d.experience} yrs</td>
                  <td>
                    <span style={{ color: 'var(--brand-warning)', fontWeight: 700 }}>★ {d.rating}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar-wrap" style={{ flex: 1, height: 6 }}>
                        <div className="progress-bar" style={{ width: `${d.drivingScore}%`, background: d.drivingScore > 85 ? 'var(--brand-success)' : d.drivingScore > 70 ? 'var(--brand-warning)' : 'var(--brand-danger)' }} />
                      </div>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600, minWidth: 28 }}>{d.drivingScore}</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge" style={{ background: `${statusColors[d.status]}18`, color: statusColors[d.status], border: `1px solid ${statusColors[d.status]}30` }}>
                      {statusLabel(d.status)}
                    </span>
                  </td>
                  <td>{d.tripsThisMonth}</td>
                  <td>₹{d.salary.toLocaleString('en-IN')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm btn-icon" onClick={e => { e.stopPropagation(); setSelected(d); }}><Edit size={14} /></button>
                      <button className="btn btn-outline btn-sm btn-icon"><Phone size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Side Detail */}
        {selected && (
          <div className="card animate-slide-left" style={{ position: 'sticky', top: 88 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 52, height: 52, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.25rem' }}>{selected.name.charAt(0)}</div>
                <div>
                  <div style={{ fontWeight: 700 }}>{selected.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selected.email}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                    <span className="badge" style={{ background: `${statusColors[selected.status]}18`, color: statusColors[selected.status], border: `1px solid ${statusColors[selected.status]}30`, fontSize: '0.68rem' }}>{selected.status.replace('_', ' ')}</span>
                    {selected.violations > 0 && <span className="badge badge-danger" style={{ fontSize: '0.68rem' }}>{selected.violations} violations</span>}
                  </div>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>

            {/* Scores */}
            <div className="stats-row" style={{ marginBottom: 16 }}>
              <div className="stat-item"><div className="stat-value" style={{ color: 'var(--brand-warning)' }}>★ {selected.rating}</div><div className="stat-label">Rating</div></div>
              <div className="stat-item"><div className="stat-value">{selected.drivingScore}</div><div className="stat-label">Drive Score</div></div>
              <div className="stat-item"><div className="stat-value">{selected.tripsThisMonth}</div><div className="stat-label">Trips/Mo</div></div>
            </div>

            {[
              { label: 'License No.', value: selected.licenseNumber },
              { label: 'License Expiry', value: selected.licenseExpiry },
              { label: 'Experience', value: `${selected.experience} years` },
              { label: 'Join Date', value: selected.joinDate },
              { label: 'Total Trips', value: selected.totalTrips },
              { label: 'Total KM', value: `${selected.totalKm.toLocaleString()} km` },
              { label: 'Salary', value: `₹${selected.salary.toLocaleString()}` },
              { label: 'Emergency', value: selected.emergencyContact },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                <span style={{ color: 'var(--text-primary)', fontFamily: item.label.includes('License') ? 'monospace' : 'inherit' }}>{item.value}</span>
              </div>
            ))}

            {selected.assignedVehicleId && (
              <div className="alert alert-info" style={{ marginTop: 12, fontSize: '0.8rem' }}>
                <Truck size={14} /> Currently assigned to vehicle {selected.assignedVehicleId.toUpperCase()}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn btn-primary" style={{ flex: 1 }}>Assign Trip</button>
              <button className="btn btn-outline" style={{ flex: 1 }}><Edit size={14} /> Edit</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverManagementPage;
