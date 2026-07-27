import React, { useState, useEffect } from 'react';
import { Search, MapPin, Truck, Clock, Package, CheckCircle, Navigation, Radio } from 'lucide-react';
import { mockShipments } from '../../data/mockData';
import type { Shipment } from '../../types';
import RealTrackingMap from '../../components/map/RealTrackingMap';
import type { MapPoint, MapVehicle } from '../../components/map/RealTrackingMap';
import { fetchRealRoadRoute } from '../../services/routingService';

const statusColors: Record<string, string> = {
  in_transit: '#3b82f6', delivered: '#10b981', loaded: '#06b6d4',
  confirmed: '#6366f1', delayed: '#ef4444', out_for_delivery: '#f59e0b',
  submitted: '#94a3c8', at_checkpoint: '#f97316',
};

const ROUTE_POINTS: MapPoint[] = [
  { city: 'Mumbai', lat: 19.076, lng: 72.877, done: true, status: 'Departed Depot', type: 'pickup' },
  { city: 'Pune', lat: 18.520, lng: 73.856, done: true, status: 'Passed Checkpoint', type: 'checkpoint' },
  { city: 'Nashik', lat: 20.011, lng: 73.789, done: false, status: 'In Transit Hub', type: 'checkpoint' },
  { city: 'Surat', lat: 21.170, lng: 72.831, done: false, status: 'Upcoming Checkpoint', type: 'checkpoint' },
  { city: 'Ahmedabad', lat: 23.022, lng: 72.571, done: false, status: 'Upcoming Checkpoint', type: 'checkpoint' },
  { city: 'Jaipur', lat: 26.912, lng: 75.787, done: false, status: 'Upcoming Checkpoint', type: 'checkpoint' },
  { city: 'Delhi', lat: 28.631, lng: 77.216, done: false, status: 'Destination Depot', type: 'delivery' },
];

const TrackShipmentPage: React.FC = () => {
  const [query, setQuery] = useState('LFT-2024-001234');
  const [selected, setSelected] = useState<Shipment | null>(mockShipments[0]);
  const [vehicleStep, setVehicleStep] = useState(1.4);
  const [roadCoords, setRoadCoords] = useState<[number, number][]>(ROUTE_POINTS.map(p => [p.lat, p.lng]));

  // Fetch real-world road coordinates from OSRM
  useEffect(() => {
    const waypoints: [number, number][] = ROUTE_POINTS.map(p => [p.lat, p.lng]);
    fetchRealRoadRoute(waypoints).then(res => {
      if (res.coordinates && res.coordinates.length > 0) {
        setRoadCoords(res.coordinates);
      }
    });
  }, []);

  // Simulate vehicle movement along actual geographic waypoints
  useEffect(() => {
    if (!selected || selected.status !== 'in_transit') return;
    const timer = setInterval(() => {
      setVehicleStep(prev => (prev < ROUTE_POINTS.length - 1 ? prev + 0.05 : 1));
    }, 3000);
    return () => clearInterval(timer);
  }, [selected]);

  const handleSearch = () => {
    const found = mockShipments.find(s => s.trackingNumber.toLowerCase() === query.toLowerCase());
    setSelected(found || null);
  };

  // Interpolate vehicle lat/lng position along route
  const getInterpolatedVehiclePos = (): MapVehicle => {
    const idx = Math.floor(vehicleStep);
    const fraction = vehicleStep - idx;
    const p1 = ROUTE_POINTS[Math.min(idx, ROUTE_POINTS.length - 1)];
    const p2 = ROUTE_POINTS[Math.min(idx + 1, ROUTE_POINTS.length - 1)];

    const currentLat = p1.lat + (p2.lat - p1.lat) * fraction;
    const currentLng = p1.lng + (p2.lng - p1.lng) * fraction;

    return {
      id: 'v1',
      registrationNumber: selected?.vehicleId || 'MH-12-AB-1234',
      type: selected?.vehicleType || 'truck',
      lat: currentLat,
      lng: currentLng,
      speed: 68,
      fuel: 72,
      status: 'in_transit',
      driverName: 'Vikram Singh',
      eta: selected?.estimatedDelivery || '~8 hrs',
      trackingNumber: selected?.trackingNumber,
    };
  };

  const routeCoords: [number, number][] = ROUTE_POINTS.map(p => [p.lat, p.lng]);
  const completedIdx = Math.ceil(vehicleStep);
  const completedCoords: [number, number][] = routeCoords.slice(0, completedIdx);
  const activeVehicle = getInterpolatedVehiclePos();

  const statusLabel = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const progressSteps = ['submitted', 'confirmed', 'vehicle_assigned', 'driver_assigned', 'loaded', 'in_transit', 'out_for_delivery', 'delivered'];
  const currentIdx = selected ? progressSteps.indexOf(selected.status) : -1;
  const progress = selected ? Math.round(((currentIdx + 1) / progressSteps.length) * 100) : 0;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Track Shipment</h1>
          <p>Real-time shipment tracking and status updates.</p>
        </div>
      </div>

      {/* Search */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-input" style={{ paddingLeft: 38 }} value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Enter tracking number (e.g. LFT-2024-001234)" onKeyDown={e => e.key === 'Enter' && handleSearch()} />
          </div>
          <button className="btn btn-primary" onClick={handleSearch}><Search size={16} /> Track</button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          {mockShipments.map(s => (
            <button key={s.id} className="btn btn-outline btn-sm" onClick={() => { setQuery(s.trackingNumber); setSelected(s); }}
              style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
              {s.trackingNumber}
            </button>
          ))}
        </div>
      </div>

      {selected ? (
        <div className="grid-2" style={{ alignItems: 'flex-start' }}>
          {/* Map Visualization */}
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <div>
                  <div className="card-title">Live Route Map</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selected.pickup.city} → {selected.delivery.city}</div>
                </div>
                {selected.status === 'in_transit' && <span className="live-indicator"><span className="live-dot" />Live GPS</span>}
              </div>

              {/* Real Leaflet Interactive Map */}
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                <RealTrackingMap
                  points={ROUTE_POINTS}
                  routeCoordinates={roadCoords.length > 0 ? roadCoords : routeCoords}
                  completedCoordinates={completedCoords}
                  vehicles={selected.status === 'in_transit' ? [activeVehicle] : []}
                  selectedVehicleId={selected.status === 'in_transit' ? activeVehicle.id : undefined}
                  height={340}
                  zoom={6}
                />

                {/* Live stats overlay */}
                {selected.status === 'in_transit' && (
                  <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
                    {[
                      { label: 'Speed', value: `${Math.round(activeVehicle.speed)} km/h`, icon: '⚡' },
                      { label: 'Location', value: `Near ${ROUTE_POINTS[Math.min(Math.floor(vehicleStep), ROUTE_POINTS.length - 1)].city}`, icon: '📍' },
                      { label: 'ETA', value: '~8 hrs', icon: '⏱' },
                      { label: 'Fuel', value: `${activeVehicle.fuel}%`, icon: '⛽' },
                    ].map(s => (
                      <div key={s.label} style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 'var(--radius-sm)', padding: '6px 12px', flex: 1, minWidth: 80 }}>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{s.icon} {s.label}</div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Progress */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">Shipment Progress</div>
                <span style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>{progress}%</span>
              </div>
              <div className="progress-bar-wrap" style={{ marginBottom: 20 }}>
                <div className="progress-bar" style={{ width: `${progress}%` }} />
              </div>
              <div style={{ display: 'flex', overflowX: 'auto', gap: 0, paddingBottom: 8 }}>
                {progressSteps.map((s, i) => (
                  <div key={s} style={{ flex: 1, textAlign: 'center', minWidth: 70 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: i <= currentIdx ? 'var(--brand-primary)' : 'var(--bg-elevated)', border: `2px solid ${i <= currentIdx ? 'var(--brand-primary)' : 'var(--border-subtle)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, fontSize: 11, color: i <= currentIdx ? 'white' : 'var(--text-muted)' }}>
                        {i < currentIdx ? '✓' : i + 1}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.6rem', color: i <= currentIdx ? 'var(--text-secondary)' : 'var(--text-disabled)', marginTop: 4 }}>
                      {s.replace(/_/g, ' ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Info + Timeline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Shipment Info */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem', color: 'var(--brand-primary)' }}>{selected.trackingNumber}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>Booked {new Date(selected.createdAt).toLocaleDateString('en-IN')}</div>
                </div>
                <span className="badge" style={{ background: `${statusColors[selected.status]}20`, color: statusColors[selected.status], border: `1px solid ${statusColors[selected.status]}40` }}>
                  {statusLabel(selected.status)}
                </span>
              </div>

              {/* Route */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', marginBottom: 12 }}>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>FROM</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{selected.pickup.city}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{selected.pickup.state}</div>
                </div>
                <div style={{ flex: 1, height: 2, background: 'linear-gradient(90deg, var(--brand-primary), var(--brand-success))', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'var(--bg-elevated)', padding: '2px 6px', borderRadius: 4, fontSize: '0.65rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>1450 km</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>TO</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{selected.delivery.city}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{selected.delivery.state}</div>
                </div>
              </div>

              {[
                { label: 'Cargo', value: `${selected.cargo.type} · ${selected.cargo.weight}kg · Qty ${selected.cargo.quantity}` },
                { label: 'Driver', value: 'Vikram Singh · +91 87654 32109' },
                { label: 'Vehicle', value: `MH-12-AB-1234 · Tata LPT 2518` },
                { label: 'ETA', value: new Date(selected.estimatedDelivery).toLocaleString('en-IN') },
                { label: 'Priority', value: selected.priority.toUpperCase(), highlight: true },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                  <span style={{ color: item.highlight ? 'var(--brand-warning)' : 'var(--text-primary)', fontWeight: 500, textAlign: 'right' }}>{item.value}</span>
                </div>
              ))}
            </div>

            {/* Status Timeline */}
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>Shipment Timeline</div>
              <div className="timeline">
                {[...selected.statusHistory].reverse().map((ev, i) => (
                  <div key={i} className="timeline-item">
                    <div className="timeline-dot-wrap">
                      <div className={`timeline-dot ${i === 0 ? 'active' : 'done'}`}>
                        {i === 0 ? <Radio size={12} /> : <CheckCircle size={12} />}
                      </div>
                      {i < selected.statusHistory.length - 1 && <div className="timeline-line" />}
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-time">{new Date(ev.timestamp).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                      <div className="timeline-label">{statusLabel(ev.status)}</div>
                      <div className="timeline-note">{ev.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>No shipment found</h3>
            <p>Enter a valid tracking number to track your shipment.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackShipmentPage;
