import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface MapPoint {
  city: string;
  lat: number;
  lng: number;
  done?: boolean;
  status?: string;
  address?: string;
  type?: 'pickup' | 'delivery' | 'checkpoint' | 'geofence';
}

export interface MapVehicle {
  id: string;
  registrationNumber: string;
  type: string;
  lat: number;
  lng: number;
  speed: number;
  fuel: number;
  status: string;
  driverName?: string;
  eta?: string;
  trackingNumber?: string;
}

export interface RealTrackingMapProps {
  points?: MapPoint[];
  routeCoordinates?: [number, number][];
  completedCoordinates?: [number, number][];
  vehicles?: MapVehicle[];
  selectedVehicleId?: string;
  center?: [number, number];
  zoom?: number;
  height?: string | number;
  onVehicleSelect?: (vehicleId: string) => void;
  showGeofences?: boolean;
}

const getVehicleEmoji = (type: string) => {
  switch (type.toLowerCase()) {
    case 'refrigerated': return '❄️';
    case 'van': return '🚐';
    case 'bike': return '🏍️';
    case 'container': return '🚢';
    default: return '🚛';
  }
};

const RealTrackingMap: React.FC<RealTrackingMapProps> = ({
  points = [],
  routeCoordinates = [],
  completedCoordinates = [],
  vehicles = [],
  selectedVehicleId,
  center = [20.5937, 78.9629],
  zoom = 5,
  height = 420,
  onVehicleSelect,
  showGeofences = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView(center, zoom);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      L.control.zoom({ position: 'topright' }).addTo(map);

      L.control.attribution({ position: 'bottomright', prefix: false })
        .addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright" style="color: #6366f1;">OpenStreetMap</a> &copy; <a href="https://carto.com/" style="color: #6366f1;">CARTO</a>')
        .addTo(map);

      mapInstanceRef.current = map;
      markersGroupRef.current = L.layerGroup().addTo(map);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;

    if (!map || !markersGroup) return;

    markersGroup.clearLayers();
    const boundsPoints: L.LatLngExpression[] = [];

    if (routeCoordinates.length > 0) {
      L.polyline(routeCoordinates, {
        color: '#6366f1',
        weight: 4,
        opacity: 0.7,
        dashArray: '8, 8',
      }).addTo(markersGroup);

      routeCoordinates.forEach(c => boundsPoints.push(c));
    }

    if (completedCoordinates.length > 0) {
      L.polyline(completedCoordinates, {
        color: '#10b981',
        weight: 5,
        opacity: 0.95,
      }).addTo(markersGroup);
    }

    points.forEach((pt, i) => {
      const isOrigin = i === 0;
      const isDestination = i === points.length - 1;
      const color = pt.done ? '#10b981' : isOrigin ? '#3b82f6' : isDestination ? '#ef4444' : '#6366f1';

      const iconHtml = `
        <div style="position: relative; text-align: center;">
          <div style="
            width: ${isOrigin || isDestination ? '22px' : '16px'};
            height: ${isOrigin || isDestination ? '22px' : '16px'};
            background: ${color};
            border: 3px solid #ffffff;
            border-radius: 50%;
            box-shadow: 0 0 10px ${color};
            margin: 0 auto;
          "></div>
          <div style="
            background: rgba(15, 23, 42, 0.9);
            color: #f8fafc;
            font-size: 11px;
            font-weight: 700;
            padding: 2px 6px;
            border-radius: 4px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            white-space: nowrap;
            margin-top: 4px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
          ">
            ${pt.city}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-map-point',
        iconSize: [60, 40],
        iconAnchor: [30, 10],
      });

      const marker = L.marker([pt.lat, pt.lng], { icon: customIcon }).addTo(markersGroup);
      boundsPoints.push([pt.lat, pt.lng]);

      const popupHtml = `
        <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 140px; color: #0f172a;">
          <div style="font-weight: 700; color: #1e293b; font-size: 13px;">${pt.city}</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
            ${isOrigin ? '📍 Origin' : isDestination ? '🏁 Destination' : '📍 Waypoint Checkpoint'}
          </div>
          ${pt.status ? `<div style="font-size: 11px; font-weight: 600; color: ${pt.done ? '#10b981' : '#f59e0b'}; margin-top: 4px;">Status: ${pt.status}</div>` : ''}
        </div>
      `;

      marker.bindPopup(popupHtml);
    });

    vehicles.forEach(v => {
      const isSelected = selectedVehicleId === v.id;
      const emoji = getVehicleEmoji(v.type);
      const isMoving = v.speed > 0;

      const vehicleIconHtml = `
        <div style="position: relative; text-align: center; cursor: pointer;">
          ${isSelected ? `
            <div style="
              position: absolute;
              top: -8px; left: 50%;
              transform: translateX(-50%);
              width: 44px; height: 44px;
              border-radius: 50%;
              background: rgba(99, 102, 241, 0.35);
              box-shadow: 0 0 20px #6366f1;
            "></div>
          ` : ''}
          <div style="
            width: 34px; height: 34px;
            border-radius: 50%;
            background: ${isSelected ? '#4f46e5' : '#1e293b'};
            border: 2px solid ${isSelected ? '#818cf8' : '#38bdf8'};
            display: flex; align-items: center; justify-content: center;
            font-size: 16px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5);
            margin: 0 auto;
            position: relative;
            z-index: 2;
          ">
            ${emoji}
          </div>
          <div style="
            background: #0f172a;
            color: #38bdf8;
            font-family: monospace;
            font-size: 10px;
            font-weight: 700;
            padding: 1px 5px;
            border-radius: 3px;
            border: 1px solid #334155;
            white-space: nowrap;
            margin-top: 2px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.4);
            position: relative;
            z-index: 2;
          ">
            ${v.registrationNumber.slice(-8)} ${isMoving ? `· ${Math.round(v.speed)}km/h` : ''}
          </div>
        </div>
      `;

      const vehicleIcon = L.divIcon({
        html: vehicleIconHtml,
        className: 'custom-vehicle-marker',
        iconSize: [80, 50],
        iconAnchor: [40, 17],
      });

      const marker = L.marker([v.lat, v.lng], { icon: vehicleIcon }).addTo(markersGroup);
      boundsPoints.push([v.lat, v.lng]);

      const vehiclePopup = `
        <div style="font-family: system-ui, sans-serif; padding: 6px; min-width: 180px; color: #0f172a;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 6px;">
            <span style="font-weight: 800; font-family: monospace; font-size: 13px; color: #4f46e5;">${v.registrationNumber}</span>
            <span style="font-size: 10px; padding: 2px 6px; border-radius: 99px; background: ${v.status === 'in_transit' ? '#dcfce7' : '#f1f5f9'}; color: ${v.status === 'in_transit' ? '#15803d' : '#475569'}; font-weight: 700;">
              ${v.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          ${v.driverName ? `<div style="font-size: 12px; font-weight: 600; color: #334155;">👤 Driver: ${v.driverName}</div>` : ''}
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 6px; font-size: 11px;">
            <div style="background: #f8fafc; padding: 4px 6px; border-radius: 4px; border: 1px solid #e2e8f0;">
              <span style="color: #64748b;">⚡ Speed:</span> <strong>${Math.round(v.speed)} km/h</strong>
            </div>
            <div style="background: #f8fafc; padding: 4px 6px; border-radius: 4px; border: 1px solid #e2e8f0;">
              <span style="color: #64748b;">⛽ Fuel:</span> <strong>${Math.round(v.fuel)}%</strong>
            </div>
          </div>
          ${v.eta ? `<div style="font-size: 11px; margin-top: 6px; color: #6366f1; font-weight: 600;">⏱ ETA: ${v.eta}</div>` : ''}
        </div>
      `;

      marker.bindPopup(vehiclePopup);

      marker.on('click', () => {
        if (onVehicleSelect) onVehicleSelect(v.id);
      });

      if (isSelected) {
        map.flyTo([v.lat, v.lng], Math.max(map.getZoom(), 8), { animate: true, duration: 1 });
      }
    });

    if (showGeofences) {
      L.circle([19.076, 72.8777], {
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 0.15,
        radius: 25000,
      }).addTo(markersGroup).bindTooltip('Mumbai Warehouse Hub Geofence');

      L.circle([28.6139, 77.209], {
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 0.15,
        radius: 30000,
      }).addTo(markersGroup).bindTooltip('Delhi Distribution Hub Geofence');
    }

    if (boundsPoints.length > 1 && !selectedVehicleId) {
      try {
        const bounds = L.latLngBounds(boundsPoints);
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 10 });
      } catch (err) {
        // ignore bounds errors
      }
    }
  }, [points, routeCoordinates, completedCoordinates, vehicles, selectedVehicleId, showGeofences]);

  return (
    <div style={{ position: 'relative', width: '100%', height, borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-subtle, rgba(255,255,255,0.1))' }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%', background: '#090d16' }} />
    </div>
  );
};

export default RealTrackingMap;
