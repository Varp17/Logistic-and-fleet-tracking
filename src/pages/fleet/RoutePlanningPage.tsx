import React, { useState } from 'react';
import { MapPin, Route, Truck, User, Clock, Fuel, Plus, Zap, Navigation, Loader2 } from 'lucide-react';
import { mockVehicles, mockDrivers, mockShipments } from '../../data/mockData';
import RealTrackingMap from '../../components/map/RealTrackingMap';
import type { MapPoint } from '../../components/map/RealTrackingMap';
import { geocodeCity, fetchRealRoadRoute } from '../../services/routingService';

const AI_SUGGESTIONS = [
  { vehicle: 'MH-12-AB-1234', driver: 'Vikram Singh', route: 'NH48 via Surat', fuelCost: '₹8,700', eta: '22 hrs', score: 94 },
  { vehicle: 'MH-04-KL-2345', driver: 'Rajesh Kumar', route: 'NH19 via Agra', fuelCost: '₹9,200', eta: '24 hrs', score: 88 },
  { vehicle: 'DL-01-CD-5678', driver: 'Anil Yadav', route: 'NH48 Express', fuelCost: '₹8,400', eta: '20 hrs', score: 91 },
];

const RoutePlanningPage: React.FC = () => {
  const [pickup, setPickup] = useState('Mumbai, Maharashtra');
  const [delivery, setDelivery] = useState('Delhi, Delhi');
  const [optType, setOptType] = useState<'fastest' | 'shortest' | 'least_fuel'>('fastest');
  const [planned, setPlanned] = useState(false);
  const [loading, setLoading] = useState(false);

  const [mapPoints, setMapPoints] = useState<MapPoint[]>([]);
  const [roadCoords, setRoadCoords] = useState<[number, number][]>([]);
  const [routeInfo, setRouteInfo] = useState<{ distanceKm: number; durationHours: number } | null>(null);

  const handleCalculateRoute = async () => {
    setLoading(true);
    setPlanned(false);

    // 1. Geocode Pickup & Delivery
    const pLoc = await geocodeCity(pickup) || { name: 'Mumbai', lat: 19.076, lng: 72.877, displayName: pickup };
    const dLoc = await geocodeCity(delivery) || { name: 'Delhi', lat: 28.631, lng: 77.216, displayName: delivery };

    const pts: MapPoint[] = [
      { city: pLoc.name.split(',')[0], lat: pLoc.lat, lng: pLoc.lng, done: true, status: 'Pickup Point', type: 'pickup' },
      { city: dLoc.name.split(',')[0], lat: dLoc.lat, lng: dLoc.lng, done: false, status: 'Delivery Point', type: 'delivery' },
    ];

    // 2. Fetch OSRM Real Road Route
    const res = await fetchRealRoadRoute([[pLoc.lat, pLoc.lng], [dLoc.lat, dLoc.lng]]);

    setMapPoints(pts);
    setRoadCoords(res.coordinates);
    setRouteInfo({ distanceKm: res.distanceKm, durationHours: res.durationHours });
    setPlanned(true);
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Route Planning</h1><p>AI-powered route optimization for your fleet with real road routing.</p></div>
      </div>

      <div className="grid-2" style={{ alignItems: 'flex-start' }}>
        {/* Planning Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Plan New Route</div>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label"><MapPin size={13} style={{ display: 'inline' }} /> Pickup Location</label>
              <input className="form-input" value={pickup} onChange={e => setPickup(e.target.value)} placeholder="Enter pickup city or address" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14, paddingLeft: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Plus size={13} /> Add intermediate stop
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label"><Navigation size={13} style={{ display: 'inline' }} /> Delivery Location</label>
              <input className="form-input" value={delivery} onChange={e => setDelivery(e.target.value)} placeholder="Enter delivery city or address" />
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Optimization Type</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {([['fastest', '⚡ Fastest'], ['shortest', '📏 Shortest'], ['least_fuel', '⛽ Least Fuel']] as [string, string][]).map(([val, label]) => (
                  <button key={val} onClick={() => setOptType(val as typeof optType)}
                    className={`btn btn-sm ${optType === val ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1, fontSize: '0.78rem' }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-grid" style={{ marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Assign Vehicle</label>
                <select className="form-select">
                  {mockVehicles.filter(v => v.status === 'available').map(v => (
                    <option key={v.id}>{v.registrationNumber} — {v.type}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Assign Driver</label>
                <select className="form-select">
                  {mockDrivers.filter(d => d.status === 'available').map(d => (
                    <option key={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleCalculateRoute} disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />} 
              {loading ? 'Calculating Real Road Route...' : 'Calculate Optimal Route'}
            </button>
          </div>

          {/* Route Constraints */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>Route Constraints</div>
            {['Avoid toll roads', 'Avoid narrow roads', 'Consider traffic', 'Real-time weather', 'Max 12h driving/day'].map((c, i) => (
              <label key={i} className="form-checkbox" style={{ marginBottom: 8 }}>
                <input type="checkbox" defaultChecked={i > 1} style={{ accentColor: 'var(--brand-primary)' }} />
                {c}
              </label>
            ))}
          </div>
        </div>

        {/* Map + Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Real Leaflet Map */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <RealTrackingMap
              points={mapPoints}
              routeCoordinates={roadCoords}
              height={340}
              zoom={5}
            />
          </div>

          {/* Real-World Distance & ETA Info Badge */}
          {planned && routeInfo && (
            <div className="card bg-indigo-50/60 border border-indigo-100 p-4 rounded-2xl flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600">Real Road Route Calculated</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">{pickup} → {delivery}</div>
              </div>
              <div className="flex gap-4 text-right">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Actual Road Distance</div>
                  <div className="text-sm font-black text-indigo-600">{routeInfo.distanceKm} km</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Est. Driving Time</div>
                  <div className="text-sm font-black text-emerald-600">~{routeInfo.durationHours} hrs</div>
                </div>
              </div>
            </div>
          )}

          {/* AI Suggestions */}
          {planned && (
            <div className="card animate-fade-in">
              <div className="card-header">
                <div>
                  <div className="card-title">🤖 AI Route Suggestions</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ranked by optimization score</div>
                </div>
              </div>
              {AI_SUGGESTIONS.map((s, i) => (
                <div key={i} style={{ padding: '14px', background: i === 0 ? 'rgba(99,102,241,0.08)' : 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: `1px solid ${i === 0 ? 'rgba(99,102,241,0.25)' : 'var(--border-subtle)'}`, marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: i === 0 ? 'var(--brand-primary)' : 'var(--text-muted)', background: i === 0 ? 'rgba(99,102,241,0.15)' : 'var(--bg-card)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>#{i + 1}</span>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Option {i + 1}: {s.route}</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem', color: i === 0 ? 'var(--brand-success)' : 'var(--text-secondary)' }}>{s.score}</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, fontSize: '0.8rem' }}>
                    <div><span style={{ color: 'var(--text-muted)' }}>🚛 </span>{s.vehicle}</div>
                    <div><span style={{ color: 'var(--text-muted)' }}>⛽ </span>{s.fuelCost}</div>
                    <div><span style={{ color: 'var(--text-muted)' }}>⏱ </span>{s.eta}</div>
                  </div>
                  {i === 0 && (
                    <button className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: 12 }}>✓ Use This Route</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoutePlanningPage;
