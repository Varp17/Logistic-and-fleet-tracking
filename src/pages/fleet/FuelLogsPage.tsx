import React, { useState } from 'react';
import { Fuel, Plus, CheckCircle, TrendingDown } from 'lucide-react';
import { mockFuelLogs, mockVehicles } from '../../data/mockData';

const FuelLogsPage: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ station: '', quantity: '', price: '', odometer: '' });
  const [submitted, setSubmitted] = useState(false);

  const totalCost = mockFuelLogs.reduce((s, l) => s + l.totalCost, 0);
  const totalLitres = mockFuelLogs.reduce((s, l) => s + l.quantity, 0);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Fuel Management</h1><p>Track fuel consumption, costs, and efficiency.</p></div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={18} /> Add Fuel Entry</button>
        </div>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Fuel Cost', value: `₹${totalCost.toLocaleString('en-IN')}`, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: <Fuel size={20} /> },
          { label: 'Total Litres', value: `${totalLitres}L`, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Fuel size={20} /> },
          { label: 'Avg Cost/Litre', value: `₹${(totalCost / totalLitres).toFixed(1)}`, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', icon: <TrendingDown size={20} /> },
          { label: 'Fuel Logs', value: mockFuelLogs.length, color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: <CheckCircle size={20} /> },
        ].map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-icon" style={{ background: k.bg }}><span style={{ color: k.color }}>{k.icon}</span></div>
            <div><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="card animate-slide-up" style={{ marginBottom: 20, border: '1px solid var(--border-default)' }}>
          <div className="card-title" style={{ marginBottom: 16 }}>Add Fuel Entry</div>
          {submitted ? (
            <div className="alert alert-success"><CheckCircle size={16} /> Fuel entry saved successfully!</div>
          ) : (
            <>
              <div className="form-grid" style={{ marginBottom: 14 }}>
                <div className="form-group">
                  <label className="form-label">Fuel Station</label>
                  <input className="form-input" value={form.station} onChange={e => setForm(f => ({ ...f, station: e.target.value }))} placeholder="HP Petrol Pump, Surat" />
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle</label>
                  <select className="form-select">{mockVehicles.map(v => <option key={v.id}>{v.registrationNumber}</option>)}</select>
                </div>
              </div>
              <div className="form-grid" style={{ marginBottom: 14 }}>
                <div className="form-group">
                  <label className="form-label">Quantity (Litres)</label>
                  <input type="number" className="form-input" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="80" />
                </div>
                <div className="form-group">
                  <label className="form-label">Price per Litre (₹)</label>
                  <input type="number" className="form-input" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="94.5" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={() => { setSubmitted(true); setTimeout(() => { setSubmitted(false); setShowForm(false); }, 2000); }}>Save Entry</button>
                <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="table-wrapper">
        <table className="table">
          <thead><tr><th>Date</th><th>Vehicle</th><th>Driver</th><th>Station</th><th>Qty (L)</th><th>Price/L</th><th>Total</th><th>Odometer</th><th>Status</th></tr></thead>
          <tbody>
            {mockFuelLogs.map(log => {
              const vehicle = mockVehicles.find(v => v.id === log.vehicleId);
              return (
                <tr key={log.id}>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(log.timestamp).toLocaleDateString('en-IN')}</td>
                  <td><span style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{vehicle?.registrationNumber}</span></td>
                  <td>Driver D{log.driverId.slice(-1)}</td>
                  <td style={{ fontSize: '0.8rem' }}>{log.station}</td>
                  <td style={{ fontWeight: 600 }}>{log.quantity}L</td>
                  <td>₹{log.pricePerLiter}</td>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{log.totalCost.toLocaleString('en-IN')}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{log.odometer.toLocaleString()}</td>
                  <td><span className={`badge ${log.verified ? 'badge-success' : 'badge-warning'}`}>{log.verified ? '✓ Verified' : 'Pending'}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FuelLogsPage;
