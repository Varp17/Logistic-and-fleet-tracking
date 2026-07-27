import React, { useState } from 'react';
import { Camera, CheckCircle, MapPin, FileSignature, Upload } from 'lucide-react';

const PODPage: React.FC = () => {
  const [delivered, setDelivered] = useState(false);
  const [form, setForm] = useState({ receiverName: '', signature: false, photo: false, remarks: '' });

  if (delivered) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 20 }}>
        <div style={{ width: 90, height: 90, background: 'rgba(16,185,129,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #10b981' }}>
          <CheckCircle size={44} color="#10b981" />
        </div>
        <h2>Delivery Confirmed!</h2>
        <p>Proof of Delivery has been submitted and the customer has been notified.</p>
        <div className="stats-row">
          <div className="stat-item"><div className="stat-value">📍</div><div className="stat-label">GPS Captured</div></div>
          <div className="stat-item"><div className="stat-value">📸</div><div className="stat-label">Photo Saved</div></div>
          <div className="stat-item"><div className="stat-value">✍️</div><div className="stat-label">Signed</div></div>
        </div>
        <button className="btn btn-primary" onClick={() => setDelivered(false)}>← Back</button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Proof of Delivery</h1><p>Capture delivery evidence for LFT-2024-001234</p></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>Delivery Details</div>
          <div style={{ display: 'flex', gap: 12, padding: '14px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
            <MapPin size={20} style={{ color: 'var(--brand-success)', flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 600 }}>12 Connaught Place, Delhi</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Receiver: Rajiv Gupta · +91 11234 56789</div>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Receiver's Name <span className="form-required">*</span></label>
            <input className="form-input" value={form.receiverName} onChange={e => setForm(f => ({ ...f, receiverName: e.target.value }))} placeholder="Enter name of person receiving" />
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Delivery Status</label>
            <select className="form-select">
              <option>Delivered</option>
              <option>Partial Delivery</option>
              <option>Rejected</option>
              <option>Customer Not Available</option>
              <option>Damaged</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Remarks</label>
            <textarea className="form-textarea" value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} placeholder="Any delivery remarks or notes..." rows={3} />
          </div>

          {/* Proof Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button onClick={() => setForm(f => ({ ...f, photo: true }))} className={`btn ${form.photo ? 'btn-success' : 'btn-outline'}`} style={{ justifyContent: 'center' }}>
              {form.photo ? <><CheckCircle size={16} /> Photo Captured</> : <><Camera size={16} /> Capture Delivery Photo</>}
            </button>
            <button onClick={() => setForm(f => ({ ...f, signature: true }))} className={`btn ${form.signature ? 'btn-success' : 'btn-outline'}`} style={{ justifyContent: 'center' }}>
              {form.signature ? <><CheckCircle size={16} /> Signature Collected</> : <><FileSignature size={16} /> Collect Customer Signature</>}
            </button>
          </div>

          {/* GPS */}
          <div className="alert alert-success" style={{ marginTop: 14, fontSize: '0.8rem' }}>
            <MapPin size={14} /> GPS Location: 28.6315°N, 77.2167°E — Auto-captured
          </div>

          <button className="btn btn-primary" style={{ width: '100%', marginTop: 20, height: 48 }}
            disabled={!form.receiverName || !form.photo || !form.signature}
            onClick={() => setDelivered(true)}>
            <CheckCircle size={18} /> Confirm Delivery & Submit POD
          </button>
        </div>

        {/* Preview */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>POD Preview</div>
          <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', minHeight: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, border: `2px dashed ${form.photo ? 'var(--brand-success)' : 'var(--border-default)'}`, marginBottom: 16, color: 'var(--text-muted)' }}>
            {form.photo ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: 8 }}>📸</div>
                <div style={{ color: 'var(--brand-success)', fontWeight: 600 }}>Photo Uploaded</div>
                <div style={{ fontSize: '0.75rem' }}>{new Date().toLocaleString('en-IN')}</div>
              </div>
            ) : (
              <><Camera size={32} style={{ opacity: 0.4 }} /><p style={{ fontSize: '0.875rem' }}>Take a delivery photo</p></>
            )}
          </div>

          {/* Signature Box */}
          <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', minHeight: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px dashed ${form.signature ? 'var(--brand-success)' : 'var(--border-default)'}`, marginBottom: 16 }}>
            {form.signature ? (
              <div style={{ textAlign: 'center', color: 'var(--brand-success)' }}>
                <div style={{ fontSize: '2rem' }}>✍️</div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Signature Captured</div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <FileSignature size={28} style={{ opacity: 0.4, marginBottom: 4 }} />
                <p style={{ fontSize: '0.8rem' }}>Customer signature area</p>
              </div>
            )}
          </div>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Automatic POD Data:</div>
            <div>📍 GPS: 28.6315°N, 77.2167°E</div>
            <div>🕐 Timestamp: {new Date().toLocaleString('en-IN')}</div>
            <div>👤 Driver: Vikram Singh (D-001)</div>
            <div>🚛 Vehicle: MH-12-AB-1234</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PODPage;
