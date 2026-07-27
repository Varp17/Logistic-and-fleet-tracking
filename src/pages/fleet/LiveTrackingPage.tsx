import React, { useState, useEffect } from 'react';
import { MapPin, Truck, Navigation, Zap, Clock, Fuel, Radio, AlertTriangle } from 'lucide-react';
import { mockVehicles, mockDrivers, mockRoutes } from '../../data/mockData';
import RealTrackingMap from '../../components/map/RealTrackingMap';
import type { MapVehicle, MapPoint } from '../../components/map/RealTrackingMap';

const LiveTrackingPage: React.FC = () => {
  const [selectedVehicle, setSelectedVehicle] = useState(mockVehicles[0]);
  const [tick, setTick] = useState(0);
  const [vehicles, setVehicles] = useState(mockVehicles);

  // Simulate vehicle movement
  useEffect(() => {
    const timer = setInterval(() => {
      setTick(t => t + 1);
      setVehicles(vs => vs.map(v => {
        if (v.status !== 'in_transit') return v;
        return {
          ...v,
          currentLat: v.currentLat + (Math.random() - 0.48) * 0.005,
          currentLng: v.currentLng + (Math.random() - 0.45) * 0.005,
          currentSpeed: Math.max(40, Math.min(90, v.currentSpeed + (Math.random() - 0.5) * 5)),
          fuelLevel: Math.max(5, v.fuelLevel - 0.05),
        };
      }));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const activeVehicles = vehicles.filter(v => ['in_transit', 'assigned'].includes(v.status));

  // Convert vehicles to MapVehicle format
  const mapVehicles: MapVehicle[] = vehicles.map(v => {
    const driver = mockDrivers.find(d => d.id === v.assignedDriverId);
    return {
      id: v.id,
      registrationNumber: v.registrationNumber,
      type: v.type,
      lat: v.currentLat,
      lng: v.currentLng,
      speed: v.currentSpeed,
      fuel: v.fuelLevel,
      status: v.status,
      driverName: driver?.name,
      eta: v.status === 'in_transit' ? '~8 hrs' : undefined,
    };
  });

  const cityHubPoints: MapPoint[] = [
    { city: 'Mumbai Depot', lat: 19.076, lng: 72.877, done: true, status: 'Active Hub', type: 'geofence' },
    { city: 'Delhi Hub', lat: 28.6139, lng: 77.2090, done: true, status: 'Active Hub', type: 'geofence' },
    { city: 'Bangalore Depot', lat: 12.9716, lng: 77.5946, done: true, status: 'Active Hub', type: 'checkpoint' },
    { city: 'Chennai Hub', lat: 13.0827, lng: 80.2707, done: true, status: 'Active Hub', type: 'checkpoint' },
    { city: 'Ahmedabad Hub', lat: 23.0225, lng: 72.5714, done: true, status: 'Active Hub', type: 'checkpoint' },
    { city: 'Pune Hub', lat: 18.5204, lng: 73.8567, done: true, status: 'Active Hub', type: 'checkpoint' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Live GPS Tracking</h1><p>Real-time vehicle locations and telemetry on real map.</p></div>
        <span className="live-indicator"><span className="live-dot" /> Live · Updates every 3s</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, height: 'calc(100vh - 200px)', minHeight: 600 }}>
        {/* Vehicle List */}
        <div className="card" style={{ overflowY: 'auto', padding: 0 }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)', fontWeight: 600, fontSize: '0.9rem' }}>
            Active Vehicles ({activeVehicles.length})
          </div>
          {activeVehicles.map(v => {
            const driver = mockDrivers.find(d => d.id === v.assignedDriverId);
            return (
              <div key={v.id} onClick={() => setSelectedVehicle(v)}
                style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer', background: selectedVehicle?.id === v.id ? 'rgba(99,102,241,0.08)' : undefined, borderLeft: selectedVehicle?.id === v.id ? '3px solid var(--brand-primary)' : '3px solid transparent', transition: 'all 150ms' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: '1.25rem' }}>{v.type === 'refrigerated' ? '❄️' : '🚛'}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '0.8rem' }}>{v.registrationNumber}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{driver?.name || 'No driver'}</div>
                    </div>
                  </div>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', animation: 'blink 1.5s infinite' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {[
                    { label: 'Speed', value: `${Math.round(v.currentSpeed)} km/h`, icon: '⚡' },
                    { label: 'Fuel', value: `${Math.round(v.fuelLevel)}%`, icon: '⛽' },
                  ].map(s => (
                    <div key={s.label} style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', padding: '5px 8px' }}>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{s.icon} {s.label}</div>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)' }}>{s.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Idle vehicles */}
          <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>IDLE VEHICLES</div>
          {vehicles.filter(v => !['in_transit', 'assigned'].includes(v.status)).map(v => (
            <div key={v.id} onClick={() => setSelectedVehicle(v)}
              style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer', opacity: 0.7 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: '1.1rem', opacity: 0.6 }}>🚛</span>
                <div>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{v.registrationNumber}</div>
                  <span className={`badge badge-${v.status === 'maintenance' ? 'warning' : 'secondary'}`} style={{ fontSize: '0.65rem' }}>{v.status.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Map Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Real Leaflet Map */}
          <div className="card" style={{ flex: 1, padding: 0, overflow: 'hidden' }}>
            <RealTrackingMap
              vehicles={mapVehicles}
              points={cityHubPoints}
              selectedVehicleId={selectedVehicle?.id}
              height="100%"
              zoom={5}
              showGeofences={true}
              onVehicleSelect={vId => {
                const found = vehicles.find(v => v.id === vId);
                if (found) setSelectedVehicle(found);
              }}
            />
          </div>

          {/* Selected Vehicle Telemetry */}
          {selectedVehicle && (
            <div className="card animate-fade-in">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '1.25rem' }}>🚛</span>
                  <div>
                    <div style={{ fontWeight: 700, fontFamily: 'monospace' }}>{selectedVehicle.registrationNumber}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selectedVehicle.brand} {selectedVehicle.model}</div>
                  </div>
                </div>
                <span className="badge badge-info" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: 'blink 1.5s infinite' }} />
                  {selectedVehicle.status.replace('_', ' ')}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                {[
                  { label: 'Speed', value: `${Math.round(selectedVehicle.currentSpeed)} km/h`, icon: <Zap size={14} /> },
                  { label: 'Fuel', value: `${Math.round(selectedVehicle.fuelLevel)}%`, icon: <Fuel size={14} /> },
                  { label: 'Engine', value: selectedVehicle.engineStatus, icon: <Radio size={14} /> },
                  { label: 'Odometer', value: `${selectedVehicle.odometer.toLocaleString()} km`, icon: <Navigation size={14} /> },
                  { label: 'Health', value: `${selectedVehicle.maintenanceScore}%`, icon: <AlertTriangle size={14} /> },
                ].map(s => (
                  <div key={s.label} style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '10px', textAlign: 'center' }}>
                    <div style={{ color: 'var(--brand-primary)', marginBottom: 4 }}>{s.icon}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{s.value}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveTrackingPage;
