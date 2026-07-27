import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Camera, ClipboardCheck } from 'lucide-react';
import type { InspectionItem } from '../../types';

const CHECKLIST_ITEMS = [
  'Engine Oil Level', 'Brake Fluid', 'Tyre Pressure (All 6)', 'Headlights & Taillights',
  'Brake Test', 'Horn', 'Battery', 'Coolant Level', 'Windshield Wipers',
  'Side Mirrors', 'Fire Extinguisher', 'Tool Kit', 'First Aid Kit',
  'RC & Insurance Documents', 'Driver License', 'Fitness Certificate',
];

type ItemStatus = 'pass' | 'fail' | 'warning' | 'pending';

const InspectionPage: React.FC = () => {
  const [items, setItems] = useState<Record<string, ItemStatus>>(
    Object.fromEntries(CHECKLIST_ITEMS.map(l => [l, 'pending']))
  );
  const [submitted, setSubmitted] = useState(false);
  const [notes, setNotes] = useState('');

  const setStatus = (label: string, status: ItemStatus) =>
    setItems(prev => ({ ...prev, [label]: status }));

  const counts = {
    pass: Object.values(items).filter(s => s === 'pass').length,
    fail: Object.values(items).filter(s => s === 'fail').length,
    warning: Object.values(items).filter(s => s === 'warning').length,
    pending: Object.values(items).filter(s => s === 'pending').length,
  };

  const score = Math.round((counts.pass / CHECKLIST_ITEMS.length) * 100);
  const allDone = counts.pending === 0;

  if (submitted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 20 }}>
        <div style={{ width: 100, height: 100, background: score >= 80 ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', border: `2px solid ${score >= 80 ? '#10b981' : '#f59e0b'}` }}>
          {score >= 80 ? '✅' : '⚠️'}
        </div>
        <h2>Inspection Score: {score}%</h2>
        <p style={{ textAlign: 'center' }}>{score >= 90 ? 'Excellent! Vehicle is safe to drive.' : score >= 70 ? 'Good. Address warnings before trip.' : 'Issues found. Do not proceed without repairs.'}</p>
        <div className="stats-row">
          <div className="stat-item"><div className="stat-value" style={{ color: '#10b981' }}>{counts.pass}</div><div className="stat-label">Passed</div></div>
          <div className="stat-item"><div className="stat-value" style={{ color: '#f59e0b' }}>{counts.warning}</div><div className="stat-label">Warnings</div></div>
          <div className="stat-item"><div className="stat-value" style={{ color: '#ef4444' }}>{counts.fail}</div><div className="stat-label">Failed</div></div>
        </div>
        <button className="btn btn-primary" onClick={() => setSubmitted(false)}>← New Inspection</button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Vehicle Inspection</h1><p>Complete pre-trip vehicle inspection checklist.</p></div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ width: 60, height: 60, borderRadius: '50%', background: score > 80 ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)', border: `3px solid ${score > 80 ? '#10b981' : '#f59e0b'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: score > 80 ? '#10b981' : '#f59e0b' }}>{score}%</div>
          </div>
        </div>
      </div>

      {/* Score */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          {[
            { label: 'Passed', count: counts.pass, color: '#10b981' },
            { label: 'Warning', count: counts.warning, color: '#f59e0b' },
            { label: 'Failed', count: counts.fail, color: '#ef4444' },
            { label: 'Pending', count: counts.pending, color: '#94a3c8' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 700, fontSize: '1.25rem', color: s.color }}>{s.count}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div className="progress-bar-wrap">
          <div className="progress-bar" style={{ width: `${score}%`, background: score > 80 ? 'var(--brand-success)' : score > 60 ? 'var(--brand-warning)' : 'var(--brand-danger)' }} />
        </div>
      </div>

      {/* Checklist */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title" style={{ marginBottom: 14 }}>Inspection Checklist</div>
        {CHECKLIST_ITEMS.map(label => {
          const s = items[label];
          return (
            <div key={label} className={`checklist-item ${s !== 'pending' ? s : ''}`}>
              <div style={{ flex: 1, fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{label}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => setStatus(label, 'pass')} className="btn btn-sm btn-icon" style={{ background: s === 'pass' ? 'rgba(16,185,129,0.2)' : 'transparent', border: `1px solid ${s === 'pass' ? '#10b981' : 'var(--border-subtle)'}`, color: s === 'pass' ? '#10b981' : 'var(--text-muted)' }}>✓</button>
                <button onClick={() => setStatus(label, 'warning')} className="btn btn-sm btn-icon" style={{ background: s === 'warning' ? 'rgba(245,158,11,0.2)' : 'transparent', border: `1px solid ${s === 'warning' ? '#f59e0b' : 'var(--border-subtle)'}`, color: s === 'warning' ? '#f59e0b' : 'var(--text-muted)' }}>⚠</button>
                <button onClick={() => setStatus(label, 'fail')} className="btn btn-sm btn-icon" style={{ background: s === 'fail' ? 'rgba(239,68,68,0.2)' : 'transparent', border: `1px solid ${s === 'fail' ? '#ef4444' : 'var(--border-subtle)'}`, color: s === 'fail' ? '#ef4444' : 'var(--text-muted)' }}>✗</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notes & Upload */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title" style={{ marginBottom: 12 }}>Additional Notes</div>
        <textarea className="form-textarea" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any additional observations or issues..." rows={3} />
        <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
          <button className="btn btn-outline" style={{ flex: 1 }}><Camera size={16} /> Upload Photos</button>
        </div>
      </div>

      <button className="btn btn-primary" style={{ width: '100%', height: 52, fontSize: '1rem' }} onClick={() => setSubmitted(true)} disabled={!allDone}>
        <ClipboardCheck size={20} /> Submit Inspection ({counts.pending} items remaining)
      </button>
    </div>
  );
};

export default InspectionPage;
