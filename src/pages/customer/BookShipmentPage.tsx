import React, { useState } from 'react';
import {
  MapPin, Package, Truck, ChevronRight, CheckCircle, Clock, Star,
  Navigation, Phone, Calendar, Weight, Thermometer, Shield, Zap
} from 'lucide-react';
import { mockShipments } from '../../data/mockData';

const STEPS = ['Pickup Details', 'Delivery Details', 'Cargo Info', 'Vehicle & Services', 'Review & Submit'];

const vehicleTypes = [
  { id: 'bike', label: 'Bike', icon: '🏍️', desc: 'Up to 50 kg', capacity: '50 kg' },
  { id: 'van', label: 'Van', icon: '🚐', desc: 'Up to 1.5 tons', capacity: '1500 kg' },
  { id: 'truck', label: 'Truck', icon: '🚚', desc: 'Up to 20 tons', capacity: '20000 kg' },
  { id: 'container', label: 'Container', icon: '📦', desc: 'Up to 25 tons', capacity: '25000 kg' },
  { id: 'refrigerated', label: 'Refrigerated', icon: '❄️', desc: 'Temperature controlled', capacity: '10000 kg' },
];

const additionalServices = [
  { id: 'express', label: 'Express Delivery', icon: <Zap size={16} />, price: 3500 },
  { id: 'insurance', label: 'Cargo Insurance', icon: <Shield size={16} />, price: 1200 },
  { id: 'packaging', label: 'Professional Packaging', icon: <Package size={16} />, price: 800 },
  { id: 'loading', label: 'Loading Assistance', icon: <Truck size={16} />, price: 500 },
  { id: 'unloading', label: 'Unloading Assistance', icon: <Truck size={16} />, price: 500 },
  { id: 'cod', label: 'Cash on Delivery (COD)', icon: <Star size={16} />, price: 200 },
];

const BookShipmentPage: React.FC = () => {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    // Pickup
    pickupStreet: '', pickupCity: '', pickupState: '', pickupPincode: '',
    pickupContact: '', pickupPhone: '', pickupDate: '', pickupTime: '',
    // Delivery
    deliveryStreet: '', deliveryCity: '', deliveryState: '', deliveryPincode: '',
    receiverName: '', receiverPhone: '',
    // Cargo
    cargoType: '', weight: '', volume: '', quantity: '',
    fragile: false, hazardous: false, tempControlled: false,
    dimL: '', dimW: '', dimH: '',
    // Vehicle & Services
    vehicleType: 'truck', services: [] as string[],
    // Documents
    docs: [] as string[],
  });

  const update = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const toggleService = (id: string) =>
    setForm(f => ({ ...f, services: f.services.includes(id) ? f.services.filter(s => s !== id) : [...f.services, id] }));

  const calcPrice = () => {
    const base = form.vehicleType === 'bike' ? 200 : form.vehicleType === 'van' ? 2000 : form.vehicleType === 'container' ? 8000 : form.vehicleType === 'refrigerated' ? 5000 : 3500;
    const svcCost = form.services.reduce((s, id) => s + (additionalServices.find(a => a.id === id)?.price || 0), 0);
    const gst = Math.round((base + svcCost) * 0.18);
    return { base, svcCost, gst, total: base + svcCost + gst };
  };

  const price = calcPrice();

  if (submitted) {
    const trackNum = 'LFT-2024-' + Math.floor(100000 + Math.random() * 900000);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 20 }}>
        <div style={{ width: 80, height: 80, background: 'rgba(16,185,129,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #10b981' }}>
          <CheckCircle size={40} color="#10b981" />
        </div>
        <h2 style={{ color: 'var(--text-primary)' }}>Shipment Booked Successfully!</h2>
        <p>Your tracking number is:</p>
        <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--brand-primary)', borderRadius: 'var(--radius-md)', padding: '12px 32px', fontFamily: 'monospace', fontSize: '1.25rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
          {trackNum}
        </div>
        <p style={{ textAlign: 'center', maxWidth: 400 }}>You will receive a confirmation email and SMS with the details. Our fleet manager will review and assign a vehicle shortly.</p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-outline" onClick={() => { setStep(0); setSubmitted(false); }}>Book Another</button>
          <button className="btn btn-primary" onClick={() => setSubmitted(false)}>Track Shipment →</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Book a Shipment</h1>
          <p>Fill in the details below to create a new shipment request.</p>
        </div>
      </div>

      {/* Wizard Steps */}
      <div className="wizard-steps">
        {STEPS.map((s, i) => (
          <div key={i} className={`wizard-step ${i < step ? 'completed' : i === step ? 'active' : ''}`}>
            <div className="wizard-step-circle">{i < step ? '✓' : i + 1}</div>
            <span className="wizard-step-label">{s}</span>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'flex-start' }}>
        {/* Form Panel */}
        <div className="card" style={{ minHeight: 400 }}>

          {/* Step 0: Pickup */}
          {step === 0 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}><MapPin size={20} style={{ color: 'var(--brand-primary)' }} /> Pickup Information</h3>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Street Address <span className="form-required">*</span></label>
                <input className="form-input" value={form.pickupStreet} onChange={e => update('pickupStreet', e.target.value)} placeholder="Building, Street, Area" />
              </div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">City <span className="form-required">*</span></label>
                  <input className="form-input" value={form.pickupCity} onChange={e => update('pickupCity', e.target.value)} placeholder="City" />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input className="form-input" value={form.pickupState} onChange={e => update('pickupState', e.target.value)} placeholder="State" />
                </div>
              </div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Pincode</label>
                  <input className="form-input" value={form.pickupPincode} onChange={e => update('pickupPincode', e.target.value)} placeholder="400001" />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Phone <span className="form-required">*</span></label>
                  <input className="form-input" value={form.pickupPhone} onChange={e => update('pickupPhone', e.target.value)} placeholder="+91 98765 43210" />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Pickup Date <span className="form-required">*</span></label>
                  <input type="date" className="form-input" value={form.pickupDate} onChange={e => update('pickupDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pickup Time</label>
                  <input type="time" className="form-input" value={form.pickupTime} onChange={e => update('pickupTime', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Delivery */}
          {step === 1 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}><Navigation size={20} style={{ color: 'var(--brand-success)' }} /> Delivery Information</h3>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Delivery Address <span className="form-required">*</span></label>
                <input className="form-input" value={form.deliveryStreet} onChange={e => update('deliveryStreet', e.target.value)} placeholder="Building, Street, Area" />
              </div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">City <span className="form-required">*</span></label>
                  <input className="form-input" value={form.deliveryCity} onChange={e => update('deliveryCity', e.target.value)} placeholder="City" />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input className="form-input" value={form.deliveryState} onChange={e => update('deliveryState', e.target.value)} placeholder="State" />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Receiver Name <span className="form-required">*</span></label>
                  <input className="form-input" value={form.receiverName} onChange={e => update('receiverName', e.target.value)} placeholder="Full name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Receiver Phone <span className="form-required">*</span></label>
                  <input className="form-input" value={form.receiverPhone} onChange={e => update('receiverPhone', e.target.value)} placeholder="+91 98765 43210" />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Cargo */}
          {step === 2 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}><Package size={20} style={{ color: 'var(--brand-warning)' }} /> Cargo Details</h3>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Shipment Type <span className="form-required">*</span></label>
                  <select className="form-select" value={form.cargoType} onChange={e => update('cargoType', e.target.value)}>
                    <option value="">Select type</option>
                    {['Electronics', 'Textiles', 'Machinery Parts', 'Pharmaceuticals', 'Food & Beverages', 'Chemicals', 'Furniture', 'Documents', 'Auto Parts', 'FMCG'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input type="number" className="form-input" value={form.quantity} onChange={e => update('quantity', e.target.value)} placeholder="No. of packages" />
                </div>
              </div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Total Weight (kg) <span className="form-required">*</span></label>
                  <input type="number" className="form-input" value={form.weight} onChange={e => update('weight', e.target.value)} placeholder="500" />
                </div>
                <div className="form-group">
                  <label className="form-label">Volume (CBM)</label>
                  <input type="number" className="form-input" value={form.volume} onChange={e => update('volume', e.target.value)} placeholder="2.5" />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Dimensions (L × W × H in cm)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  <input type="number" className="form-input" value={form.dimL} onChange={e => update('dimL', e.target.value)} placeholder="Length" />
                  <input type="number" className="form-input" value={form.dimW} onChange={e => update('dimW', e.target.value)} placeholder="Width" />
                  <input type="number" className="form-input" value={form.dimH} onChange={e => update('dimH', e.target.value)} placeholder="Height" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                <label className="form-checkbox"><input type="checkbox" checked={form.fragile} onChange={e => update('fragile', e.target.checked)} /> Fragile</label>
                <label className="form-checkbox"><input type="checkbox" checked={form.hazardous} onChange={e => update('hazardous', e.target.checked)} /> Hazardous</label>
                <label className="form-checkbox"><input type="checkbox" checked={form.tempControlled} onChange={e => update('tempControlled', e.target.checked)} /> <Thermometer size={16} /> Temperature Controlled</label>
              </div>
            </div>
          )}

          {/* Step 3: Vehicle & Services */}
          {step === 3 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 16 }}>Vehicle Preference</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 24 }}>
                {vehicleTypes.map(v => (
                  <div key={v.id} onClick={() => update('vehicleType', v.id)} style={{
                    padding: '14px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                    border: `2px solid ${form.vehicleType === v.id ? 'var(--brand-primary)' : 'var(--border-subtle)'}`,
                    background: form.vehicleType === v.id ? 'rgba(99,102,241,0.1)' : 'var(--bg-elevated)',
                    transition: 'all 150ms'
                  }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{v.icon}</div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{v.label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{v.desc}</div>
                  </div>
                ))}
              </div>
              <h3 style={{ marginBottom: 12 }}>Additional Services</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {additionalServices.map(s => (
                  <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: `1px solid ${form.services.includes(s.id) ? 'var(--brand-primary)' : 'var(--border-subtle)'}`, cursor: 'pointer', transition: 'all 150ms' }}>
                    <input type="checkbox" checked={form.services.includes(s.id)} onChange={() => toggleService(s.id)} style={{ accentColor: 'var(--brand-primary)', width: 16, height: 16 }} />
                    <span style={{ color: 'var(--brand-primary)' }}>{s.icon}</span>
                    <span style={{ flex: 1, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{s.label}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>+₹{s.price.toLocaleString()}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 20 }}>Review & Confirm</h3>
              {[
                { label: 'Pickup', value: `${form.pickupCity || 'Mumbai'}, ${form.pickupState || 'Maharashtra'}` },
                { label: 'Delivery', value: `${form.deliveryCity || 'Delhi'}, ${form.deliveryState || 'Delhi'}` },
                { label: 'Cargo', value: `${form.cargoType || 'General'} · ${form.weight || 0}kg · Qty: ${form.quantity || 0}` },
                { label: 'Vehicle', value: vehicleTypes.find(v => v.id === form.vehicleType)?.label || 'Truck' },
                { label: 'Services', value: form.services.length > 0 ? form.services.join(', ') : 'None' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{item.label}</span>
                  <span style={{ color: 'var(--text-primary)', fontSize: '0.875rem', fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{item.value}</span>
                </div>
              ))}
              <div className="alert alert-info" style={{ marginTop: 16 }}>
                <Shield size={16} /> Your shipment will be reviewed and a quote confirmed within 30 minutes.
              </div>
            </div>
          )}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border-subtle)' }}>
            <button className="btn btn-outline" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>← Back</button>
            {step < 4 ? (
              <button className="btn btn-primary" onClick={() => setStep(s => s + 1)}>Continue <ChevronRight size={18} /></button>
            ) : (
              <button className="btn btn-success" onClick={() => setSubmitted(true)}><CheckCircle size={18} /> Confirm Booking</button>
            )}
          </div>
        </div>

        {/* Price Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Price Estimate</div>
              <span className="live-indicator"><span className="live-dot" />Live</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Freight Charges</span>
                <span style={{ color: 'var(--text-primary)' }}>₹{price.base.toLocaleString('en-IN')}</span>
              </div>
              {form.services.length > 0 && additionalServices.filter(s => form.services.includes(s.id)).map(s => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                  <span style={{ color: 'var(--text-primary)' }}>₹{s.price.toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>GST (18%)</span>
                <span style={{ color: 'var(--text-primary)' }}>₹{price.gst.toLocaleString('en-IN')}</span>
              </div>
              <hr className="divider" />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span style={{ color: 'var(--text-primary)' }}>Total</span>
                <span style={{ color: 'var(--brand-primary)', fontSize: '1.25rem' }}>₹{price.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 12, fontSize: '0.9rem' }}>What happens next?</div>
            {['Shipment submitted for review', 'Fleet manager assigns vehicle & driver', 'You get notified on confirmation', 'Driver departs on scheduled date', 'Live GPS tracking throughout'].map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.68rem', fontWeight: 700, color: 'var(--brand-primary)', flexShrink: 0 }}>{i + 1}</div>
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookShipmentPage;
