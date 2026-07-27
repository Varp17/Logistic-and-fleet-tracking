import React from 'react';
import {
  Package, Truck, Clock, DollarSign, TrendingUp, MapPin,
  CheckCircle, AlertTriangle, Star, ArrowUpRight, Plus, Eye
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockShipments, mockInvoices, mockNotifications } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

const getStatusBadgeClass = (status: string) => {
  const map: Record<string, string> = {
    in_transit: 'badge-info', delivered: 'badge-success', confirmed: 'badge-primary',
    loaded: 'badge-cyan', delayed: 'badge-danger', out_for_delivery: 'badge-warning',
    submitted: 'badge-secondary', approved: 'badge-success', cancelled: 'badge-danger',
  };
  return `badge ${map[status] || 'badge-secondary'}`;
};

const getStatusLabel = (status: string) =>
  status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const shipments = mockShipments.filter(s => s.customerId === user?.id);
  const invoices = mockInvoices.filter(i => i.customerId === user?.id);
  const notifications = mockNotifications.filter(n => n.userId === user?.id && !n.read);

  const active = shipments.filter(s => ['in_transit', 'loaded', 'out_for_delivery', 'at_checkpoint'].includes(s.status)).length;
  const delivered = shipments.filter(s => s.status === 'delivered').length;
  const pending = shipments.filter(s => ['confirmed', 'submitted', 'approved'].includes(s.status)).length;
  const totalSpend = invoices.reduce((sum, i) => sum + i.total, 0);

  return (
    <div>
      {/* Welcome */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>Good morning, {user?.name?.split(' ')[0]}! 👋</h1>
          <p>Here's an overview of your shipments and account activity.</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => navigate('/customer/book')}>
            <Plus size={18} /> Book Shipment
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {[
          { icon: <Truck size={22} />, label: 'Active Shipments', value: active, change: '+2', up: true, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
          { icon: <CheckCircle size={22} />, label: 'Delivered', value: delivered, change: '+8', up: true, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { icon: <Clock size={22} />, label: 'Pending', value: pending, change: '0', up: true, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { icon: <DollarSign size={22} />, label: 'Total Spend', value: `₹${(totalSpend / 1000).toFixed(0)}K`, change: '+12%', up: true, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
        ].map((kpi, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-icon" style={{ background: kpi.bg }}>
              <span style={{ color: kpi.color }}>{kpi.icon}</span>
            </div>
            <div>
              <div className="kpi-label">{kpi.label}</div>
              <div className="kpi-value">{kpi.value}</div>
            </div>
            <div className={`kpi-change ${kpi.up ? 'up' : 'down'}`}>
              <TrendingUp size={12} /> {kpi.change} this month
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 20 }}>
        {/* Recent Shipments */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Shipments</div>
              <div className="card-subtitle">Your latest shipment activity</div>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/customer/shipments')}>
              View All <ArrowUpRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {shipments.slice(0, 4).map(s => (
              <div key={s.id} style={{ display: 'flex', gap: 12, padding: '12px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', cursor: 'pointer', transition: 'all 150ms' }}
                onClick={() => navigate('/customer/track')}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-default)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
              >
                <div style={{ width: 40, height: 40, background: 'rgba(99,102,241,0.12)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Package size={18} style={{ color: 'var(--brand-primary)' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>{s.trackingNumber}</div>
                    <span className={getStatusBadgeClass(s.status)}>{getStatusLabel(s.status)}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={11} /> {s.pickup.city} → {s.delivery.city}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-disabled)', marginTop: 2 }}>
                    {s.cargo.type} · {s.cargo.weight}kg · ETA {new Date(s.estimatedDelivery).toLocaleDateString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity + Invoices */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Activity */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Recent Activity</div>
            </div>
            <div className="timeline">
              {shipments.flatMap(s => s.statusHistory).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 4).map((ev, i) => (
                <div className="timeline-item" key={i}>
                  <div className="timeline-dot-wrap">
                    <div className={`timeline-dot ${i === 0 ? 'active' : 'done'}`}>
                      {i === 0 ? '●' : '✓'}
                    </div>
                    {i < 3 && <div className="timeline-line" />}
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-time">{new Date(ev.timestamp).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                    <div className="timeline-label">{getStatusLabel(ev.status)}</div>
                    <div className="timeline-note">{ev.note}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Invoices */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Latest Invoices</div>
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/customer/invoices')}>View All</button>
            </div>
            {invoices.slice(0, 3).map(inv => (
              <div key={inv.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, fontFamily: 'monospace' }}>{inv.invoiceNumber}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Due {inv.dueDate}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{inv.total.toLocaleString('en-IN')}</div>
                  <span className={`badge ${inv.status === 'paid' ? 'badge-success' : inv.status === 'overdue' ? 'badge-danger' : 'badge-warning'}`}>
                    {inv.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header">
            <div className="card-title">Unread Notifications</div>
            <span className="badge badge-danger">{notifications.length}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {notifications.map(n => (
              <div key={n.id} className={`alert alert-${n.type === 'success' ? 'success' : n.type === 'warning' ? 'warning' : 'info'}`}>
                <AlertTriangle size={16} />
                <div>
                  <strong>{n.title}</strong>
                  <p style={{ color: 'inherit', margin: '2px 0 0', fontSize: '0.85rem' }}>{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
