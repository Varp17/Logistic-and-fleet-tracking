import React, { useState } from 'react';
import { Plus, Search, Filter, Truck, AlertTriangle, Wrench, MapPin, Fuel, Edit, Eye } from 'lucide-react';
import { mockVehicles } from '../../data/mockData';
import type { Vehicle } from '../../types';

const statusColors: Record<string, string> = {
  available: '#10b981', assigned: '#6366f1', loading: '#06b6d4',
  in_transit: '#3b82f6', maintenance: '#f59e0b', out_of_service: '#ef4444',
};

const VehicleManagementPage: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles);
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = vehicles.filter(v => {
    if (filter !== 'all' && v.status !== filter) return false;
    if (search && !v.registrationNumber.toLowerCase().includes(search.toLowerCase()) &&
      !v.brand.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const statusLabel = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const isExpiringSoon = (date: string) => {
    const diff = new Date(date).getTime() - Date.now();
    return diff < 90 * 24 * 60 * 60 * 1000;
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Vehicle Management</h1><p>Manage your fleet of {vehicles.length} vehicles.</p></div>
        <div className="page-header-actions">
          <button className="btn btn-primary"><Plus size={18} /> Add Vehicle</button>
        </div>
      </div>

      {/* Status tabs */}
      <div className="tabs">
        {['all', 'available', 'in_transit', 'assigned', 'maintenance', 'out_of_service'].map(s => (
          <button key={s} className={`tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'all' ? `All (${vehicles.length})` : `${statusLabel(s)} (${vehicles.filter(v => v.status === s).length})`}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: 20 }}>
        {/* Grid */}
        <div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ position: 'relative', maxWidth: 320 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search vehicles..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          <div className="grid-auto">
            {filtered.map(v => {
              const docsExpiring = v.documents.filter(d => isExpiringSoon(d.expiryDate));
              return (
                <div key={v.id} className="entity-card" onClick={() => setSelected(v === selected ? null : v)}
                  style={{ borderColor: selected?.id === v.id ? 'var(--brand-primary)' : undefined }}>
                  <div className="entity-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ fontSize: '1.75rem' }}>
                        {v.type === 'bike' ? '🏍️' : v.type === 'van' ? '🚐' : v.type === 'container' ? '📦' : v.type === 'refrigerated' ? '❄️' : '🚛'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-primary)' }}>{v.registrationNumber}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{v.brand} {v.model} · {v.year}</div>
                      </div>
                    </div>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: statusColors[v.status] || '#94a3c8', animation: v.status === 'in_transit' ? 'blink 1.5s infinite' : 'none' }} />
                  </div>

                  <span className="badge badge-secondary" style={{ marginBottom: 10, background: `${statusColors[v.status]}18`, color: statusColors[v.status], border: `1px solid ${statusColors[v.status]}30` }}>
                    {statusLabel(v.status)}
                  </span>

                  {/* Fuel bar */}
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                      <span><Fuel size={11} /> Fuel Level</span>
                      <span style={{ color: v.fuelLevel < 30 ? 'var(--brand-danger)' : 'var(--text-secondary)' }}>{v.fuelLevel}%</span>
                    </div>
                    <div className="progress-bar-wrap" style={{ height: 6 }}>
                      <div className="progress-bar" style={{ width: `${v.fuelLevel}%`, background: v.fuelLevel < 30 ? 'var(--brand-danger)' : v.fuelLevel < 50 ? 'var(--brand-warning)' : 'var(--brand-success)' }} />
                    </div>
                  </div>

                  <div className="stats-row" style={{ padding: '10px', gap: 10 }}>
                    <div className="stat-item">
                      <div className="stat-value" style={{ fontSize: '1rem' }}>{v.capacityKg.toLocaleString()}</div>
                      <div className="stat-label">Cap (kg)</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value" style={{ fontSize: '1rem' }}>{v.odometer.toLocaleString()}</div>
                      <div className="stat-label">Odometer</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value" style={{ fontSize: '1rem' }}>{v.maintenanceScore}%</div>
                      <div className="stat-label">Health</div>
                    </div>
                  </div>

                  {docsExpiring.length > 0 && (
                    <div className="alert alert-warning" style={{ marginTop: 10, padding: '6px 10px', fontSize: '0.75rem' }}>
                      <AlertTriangle size={12} /> {docsExpiring.length} document(s) expiring soon
                    </div>
                  )}

                  {v.status === 'in_transit' && (
                    <div style={{ display: 'flex', gap: 6, marginTop: 10, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <MapPin size={13} />
                      <span>{v.currentSpeed} km/h · Engine {v.engineStatus}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Side Panel */}
        {selected && (
          <div className="card animate-slide-left" style={{ position: 'sticky', top: 88 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>
                  {selected.type === 'bike' ? '🏍️' : selected.type === 'van' ? '🚐' : selected.type === 'container' ? '📦' : selected.type === 'refrigerated' ? '❄️' : '🚛'}
                </div>
                <div style={{ fontWeight: 700, fontFamily: 'monospace' }}>{selected.registrationNumber}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selected.brand} {selected.model}</div>
              </div>
              <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>

            {[
              { label: 'Type', value: selected.type },
              { label: 'Fuel Type', value: selected.fuelType.toUpperCase() },
              { label: 'Capacity', value: `${selected.capacityKg.toLocaleString()} kg / ${selected.volumeCbm} CBM` },
              { label: 'Depot', value: selected.depotLocation },
              { label: 'GPS Device', value: selected.gpsDeviceId },
              { label: 'Total Trips', value: selected.totalTrips },
              { label: 'Avg Mileage', value: `${selected.avgMileage} km/L` },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500, textTransform: 'capitalize' }}>{item.value}</span>
              </div>
            ))}

            <div style={{ marginTop: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 10, fontSize: '0.875rem' }}>Documents</div>
              {selected.documents.map((doc, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', marginBottom: 6, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', border: `1px solid ${isExpiringSoon(doc.expiryDate) ? 'rgba(245,158,11,0.3)' : 'var(--border-subtle)'}` }}>
                  <span style={{ textTransform: 'capitalize' }}>{doc.type.replace('_', ' ')}</span>
                  <span style={{ color: isExpiringSoon(doc.expiryDate) ? 'var(--brand-warning)' : 'var(--text-muted)' }}>Exp: {doc.expiryDate}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn btn-primary" style={{ flex: 1 }}><Edit size={15} /> Edit</button>
              <button className="btn btn-outline" style={{ flex: 1 }}><Wrench size={15} /> Schedule</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleManagementPage;
