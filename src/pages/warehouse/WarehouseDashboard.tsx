import React, { useState } from 'react';
import { Building2, Package, BarChart3, CheckCircle, Truck, QrCode, Plus, Search } from 'lucide-react';
import { mockPackages, mockLoadingDocks, mockShipments } from '../../data/mockData';

const WarehouseDashboard: React.FC = () => {
  const [scanInput, setScanInput] = useState('');
  const [scanned, setScanned] = useState<typeof mockPackages[0] | null>(null);
  const [scanError, setScanError] = useState('');

  const handleScan = () => {
    const found = mockPackages.find(p => p.barcode.toLowerCase() === scanInput.toLowerCase());
    if (found) { setScanned(found); setScanError(''); }
    else { setScanError('Package not found. Check barcode and try again.'); setScanned(null); }
  };

  const dockStatus = { available: mockLoadingDocks.filter(d => d.status === 'available').length, loading: mockLoadingDocks.filter(d => d.status === 'loading').length, unloading: mockLoadingDocks.filter(d => d.status === 'unloading').length };
  const packageStatus = { stored: mockPackages.filter(p => p.status === 'stored').length, loaded: mockPackages.filter(p => p.status === 'loaded').length };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Warehouse Management</h1><p>Loading docks, inventory, and package management.</p></div>
        <div className="page-header-actions">
          <button className="btn btn-primary"><Plus size={18} /> Receive Shipment</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Packages', value: mockPackages.length, icon: <Package size={20} />, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'In Storage', value: packageStatus.stored, icon: <Building2 size={20} />, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
          { label: 'Loaded', value: packageStatus.loaded, icon: <Truck size={20} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Docks Available', value: dockStatus.available, icon: <BarChart3 size={20} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
        ].map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-icon" style={{ background: k.bg }}><span style={{ color: k.color }}>{k.icon}</span></div>
            <div><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Scan */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>📦 Package Scanner</div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
              <input className="form-input" placeholder="Scan or enter barcode..." value={scanInput} onChange={e => setScanInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleScan()} style={{ fontFamily: 'monospace' }} />
              <button className="btn btn-primary" onClick={handleScan}><Search size={16} /> Scan</button>
            </div>
            <div style={{ marginBottom: 12, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Try: <span style={{ fontFamily: 'monospace', cursor: 'pointer', color: 'var(--brand-primary)' }} onClick={() => setScanInput('PKG-LFT-001234-01')}>PKG-LFT-001234-01</span> or <span style={{ fontFamily: 'monospace', cursor: 'pointer', color: 'var(--brand-primary)' }} onClick={() => setScanInput('PKG-LFT-001236-01')}>PKG-LFT-001236-01</span>
            </div>

            {scanError && <div className="alert alert-danger">{scanError}</div>}
            {scanned && (
              <div className="alert alert-success animate-fade-in" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>✓ Package Found!</div>
                <div style={{ fontSize: '0.8rem' }}>
                  <div><strong>Barcode:</strong> {scanned.barcode}</div>
                  <div><strong>Description:</strong> {scanned.description}</div>
                  <div><strong>Weight:</strong> {scanned.weight}kg</div>
                  <div><strong>Status:</strong> {scanned.status}</div>
                  <div><strong>Location:</strong> {scanned.location}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="btn btn-success btn-sm">✓ Confirm Load</button>
                  <button className="btn btn-outline btn-sm">📦 Store</button>
                </div>
              </div>
            )}
          </div>

          {/* Packages Table */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>Recent Packages</div>
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table className="table">
                <thead><tr><th>Barcode</th><th>Description</th><th>Status</th><th>Location</th></tr></thead>
                <tbody>
                  {mockPackages.map(p => (
                    <tr key={p.id}>
                      <td><span style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{p.barcode}</span></td>
                      <td style={{ fontSize: '0.8rem' }}>{p.description}</td>
                      <td><span className={`badge ${p.status === 'loaded' ? 'badge-success' : p.status === 'stored' ? 'badge-info' : 'badge-secondary'}`}>{p.status}</span></td>
                      <td style={{ fontSize: '0.8rem' }}>{p.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Loading Docks */}
        <div>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Loading Docks</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {mockLoadingDocks.map(dock => (
                <div key={dock.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: `1px solid ${dock.status === 'available' ? 'rgba(16,185,129,0.2)' : dock.status === 'loading' ? 'rgba(99,102,241,0.2)' : dock.status === 'unloading' ? 'rgba(245,158,11,0.2)' : 'rgba(148,163,200,0.2)'}` }}>
                  <div style={{ fontSize: '1.5rem' }}>
                    {dock.status === 'available' ? '🟢' : dock.status === 'loading' ? '🔵' : dock.status === 'unloading' ? '🟡' : '⚪'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{dock.name}</div>
                    {dock.vehicleId && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vehicle: {dock.vehicleId}</div>}
                    {dock.assignedAt && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Since {new Date(dock.assignedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>}
                  </div>
                  <span className={`badge ${dock.status === 'available' ? 'badge-success' : dock.status === 'loading' ? 'badge-primary' : dock.status === 'unloading' ? 'badge-warning' : 'badge-secondary'}`}>
                    {dock.status}
                  </span>
                  {dock.status === 'available' && <button className="btn btn-outline btn-sm">Assign</button>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarehouseDashboard;
