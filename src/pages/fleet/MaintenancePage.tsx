import React, { useState } from 'react';
import { Wrench, Calendar, Plus, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { mockMaintenance, mockVehicles } from '../../data/mockData';
import type { MaintenanceRecord } from '../../types';

const typeIcons: Record<string, string> = {
  oil_change: '🛢️', brake_check: '🔧', tyre_rotation: '🔄',
  battery: '🔋', alignment: '⚙️', general: '🔩',
};

const MaintenancePage: React.FC = () => {
  const [records] = useState<MaintenanceRecord[]>(mockMaintenance);
  const [filter, setFilter] = useState('all');

  const filtered = records.filter(r => filter === 'all' || r.status === filter);
  const totalCost = records.reduce((s, r) => s + r.cost, 0);
  const completed = records.filter(r => r.status === 'completed').length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Maintenance Scheduler</h1><p>Preventive maintenance tracking and scheduling.</p></div>
        <div className="page-header-actions"><button className="btn btn-primary"><Plus size={18} /> Schedule Maintenance</button></div>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Scheduled', value: records.filter(r => r.status === 'scheduled').length, icon: <Calendar size={20} />, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'In Progress', value: records.filter(r => r.status === 'in_progress').length, icon: <Wrench size={20} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Completed', value: completed, icon: <CheckCircle size={20} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Total Cost', value: `₹${(totalCost / 1000).toFixed(0)}K`, icon: <AlertTriangle size={20} />, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
        ].map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-icon" style={{ background: k.bg }}><span style={{ color: k.color }}>{k.icon}</span></div>
            <div><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>
          </div>
        ))}
      </div>

      <div className="tabs">
        {['all', 'scheduled', 'in_progress', 'completed', 'overdue'].map(s => (
          <button key={s} className={`tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())} ({s === 'all' ? records.length : records.filter(r => r.status === s).length})
          </button>
        ))}
      </div>

      <div className="grid-auto">
        {filtered.map(r => {
          const vehicle = mockVehicles.find(v => v.id === r.vehicleId);
          return (
            <div key={r.id} className="card" style={{ borderLeft: `3px solid ${r.status === 'completed' ? 'var(--brand-success)' : r.status === 'in_progress' ? 'var(--brand-warning)' : r.status === 'overdue' ? 'var(--brand-danger)' : 'var(--brand-primary)'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: '1.5rem' }}>{typeIcons[r.type] || '🔧'}</span>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>{r.type.replace('_', ' ')}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{vehicle?.registrationNumber}</div>
                  </div>
                </div>
                <span className={`badge ${r.status === 'completed' ? 'badge-success' : r.status === 'in_progress' ? 'badge-warning' : r.status === 'overdue' ? 'badge-danger' : 'badge-primary'}`}>
                  {r.status.replace('_', ' ')}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>{r.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.8rem' }}>
                <div style={{ background: 'var(--bg-elevated)', padding: '8px', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>📅 Scheduled</div>
                  <div style={{ fontWeight: 600 }}>{r.scheduledDate}</div>
                </div>
                <div style={{ background: 'var(--bg-elevated)', padding: '8px', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>💰 Cost</div>
                  <div style={{ fontWeight: 600 }}>₹{r.cost.toLocaleString()}</div>
                </div>
              </div>
              {r.technician && <div style={{ marginTop: 10, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>👷 {r.technician}</div>}
              {r.status !== 'completed' && <button className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: 12 }}>{r.status === 'in_progress' ? '✓ Mark Complete' : '▶ Start'}</button>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MaintenancePage;
