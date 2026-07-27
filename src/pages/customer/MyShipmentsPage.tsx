import React, { useState } from 'react';
import { Download, Eye, Search, Filter } from 'lucide-react';
import { mockShipments } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import type { Shipment } from '../../types';
import ShipmentDetailsModal from '../../components/shipment/ShipmentDetailsModal';

const statusClasses: Record<string, string> = {
  in_transit: 'badge-info', delivered: 'badge-success', confirmed: 'badge-primary',
  loaded: 'badge-cyan', delayed: 'badge-danger', submitted: 'badge-secondary',
  cancelled: 'badge-danger', returned: 'badge-warning',
};

const MyShipmentsPage: React.FC = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);

  const all = mockShipments.filter(s => s.customerId === user?.id);
  const filtered = all.filter(s => {
    if (filter !== 'all' && s.status !== filter) return false;
    if (search && !s.trackingNumber.toLowerCase().includes(search.toLowerCase()) && !s.pickup.city.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const statusLabel = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>My Shipments</h1>
          <p>View and manage all your shipment requests.</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-outline"><Download size={16} /> Export CSV</button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search by tracking #, city..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="tabs" style={{ margin: 0, flex: 'none' }}>
            {['all', 'in_transit', 'delivered', 'confirmed', 'delayed'].map(f => (
              <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ padding: '6px 14px' }}>
                {f === 'all' ? 'All' : statusLabel(f)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Tracking #</th>
              <th>Route</th>
              <th>Cargo</th>
              <th>Priority</th>
              <th>Status</th>
              <th>ETA</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40 }}><div className="empty-state" style={{ padding: 0 }}>No shipments found</div></td></tr>
            ) : filtered.map(s => (
              <tr key={s.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => setSelectedShipment(s)}>
                <td>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedShipment(s); }}
                    className="font-mono font-bold text-xs text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                  >
                    {s.trackingNumber}
                  </button>
                </td>
                <td>{s.pickup.city} → {s.delivery.city}</td>
                <td><div>{s.cargo.type}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.cargo.weight}kg · Qty {s.cargo.quantity}</div></td>
                <td><span className={`badge ${s.priority === 'critical' ? 'badge-danger' : s.priority === 'express' ? 'badge-warning' : 'badge-secondary'}`}>{s.priority}</span></td>
                <td><span className={`badge ${statusClasses[s.status] || 'badge-secondary'}`}>{statusLabel(s.status)}</span></td>
                <td style={{ fontSize: '0.8rem' }}>{new Date(s.estimatedDelivery).toLocaleDateString('en-IN')}</td>
                <td style={{ fontWeight: 600 }}>₹{s.price.toLocaleString('en-IN')}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                    <button 
                      onClick={() => setSelectedShipment(s)}
                      className="btn btn-outline btn-sm btn-icon" 
                      title="View Shipment Details"
                    >
                      <Eye size={14} />
                    </button>
                    {s.status === 'delivered' && <button className="btn btn-outline btn-sm"><Download size={14} /> POD</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Shipment Details Modal */}
      <ShipmentDetailsModal
        shipment={selectedShipment}
        onClose={() => setSelectedShipment(null)}
      />
    </div>
  );
};

export default MyShipmentsPage;
