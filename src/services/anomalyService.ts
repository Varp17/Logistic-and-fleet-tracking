import { mockMaintenance, mockShipments, mockVehicles } from '../data/mockData.ts';
import type { MaintenanceRecord, Shipment, Vehicle } from '../types/index.ts';

export type AnomalySeverity = 'low' | 'medium' | 'high' | 'critical';

export interface LiveAnomaly {
  id: string;
  domain: string;
  severity: AnomalySeverity;
  title: string;
  location: string;
  source: string;
  detectedAt: string;
  evidence: string;
  recommendedAction: string;
  affectedWorkflow: string;
}

export function severityRank(severity: AnomalySeverity): number {
  return { low: 1, medium: 2, high: 3, critical: 4 }[severity] || 0;
}

export function scoreWeatherRisk(weather: Record<string, number | string | undefined>): AnomalySeverity {
  const rain = Number(weather.rain ?? weather.precipitation ?? 0);
  const temperature = Number(weather.temperature_2m ?? 0);
  const wind = Number(weather.wind_speed_10m ?? 0);
  const humidity = Number(weather.relative_humidity_2m ?? 0);

  if (rain >= 25 || wind >= 50 || temperature >= 43) return 'critical';
  if (rain >= 10 || wind >= 35 || temperature >= 38 || humidity >= 90) return 'high';
  if (rain >= 3 || wind >= 24 || temperature >= 34 || humidity >= 80) return 'medium';
  return 'low';
}

export function scoreRouteAnomaly(routeDurationSeconds: number, promisedDurationSeconds: number): AnomalySeverity {
  const ratio = routeDurationSeconds / Math.max(promisedDurationSeconds, 1);
  if (ratio >= 1.8) return 'critical';
  if (ratio >= 1.4) return 'high';
  if (ratio >= 1.15) return 'medium';
  return 'low';
}

function fallbackRouteAnomaly(): LiveAnomaly {
  return {
    id: 'lft-fallback-live-source',
    domain: 'route-weather',
    severity: 'medium',
    title: 'Live source unavailable',
    location: 'Active route network',
    source: 'Open-Meteo / OSRM unavailable',
    detectedAt: 'Offline fallback',
    evidence: 'Using seeded route risk because public API data could not be reached.',
    recommendedAction: 'Keep customers informed and review high-priority shipments before dispatch.',
    affectedWorkflow: 'Fleet dashboard, driver trip, and customer ETA updates',
  };
}

export function createOperationalAnomalies(
  vehicles: Vehicle[] = mockVehicles,
  shipments: Shipment[] = mockShipments,
  maintenance: MaintenanceRecord[] = mockMaintenance,
): LiveAnomaly[] {
  const anomalies: LiveAnomaly[] = [];
  const lowFuelActive = vehicles.filter((vehicle) => vehicle.status === 'in_transit' && vehicle.fuelLevel < 65);
  const maintenanceRisk = vehicles.filter((vehicle) => vehicle.status === 'in_transit' && vehicle.maintenanceScore < 80);
  const coldChain = shipments.filter((shipment) => shipment.cargo.temperatureControlled && shipment.status !== 'delivered');
  const overdue = maintenance.filter((record) => record.status === 'overdue');

  if (lowFuelActive.length > 0) {
    anomalies.push({
      id: 'lft-low-fuel-long-route',
      domain: 'fleet-fuel',
      severity: lowFuelActive.some((vehicle) => vehicle.fuelLevel < 35) ? 'high' : 'medium',
      title: 'Fuel risk on active route',
      location: lowFuelActive.map((vehicle) => vehicle.depotLocation).join(', '),
      source: 'Vehicle telemetry mock plus live route review',
      detectedAt: new Date().toISOString(),
      evidence: `${lowFuelActive.length} in-transit vehicle(s) below route fuel comfort threshold.`,
      recommendedAction: 'Add refuel stop before the next checkpoint and notify the driver.',
      affectedWorkflow: 'Live tracking and driver fuel entry',
    });
  }

  if (maintenanceRisk.length > 0 || overdue.length > 0) {
    anomalies.push({
      id: 'lft-maintenance-active-trip',
      domain: 'maintenance',
      severity: overdue.length > 0 ? 'high' : 'medium',
      title: 'Maintenance risk conflicts with dispatch',
      location: maintenanceRisk.map((vehicle) => vehicle.registrationNumber).join(', ') || 'Fleet scheduler',
      source: 'Maintenance score and scheduled records',
      detectedAt: new Date().toISOString(),
      evidence: `${maintenanceRisk.length} active vehicle(s) under 80 health; ${overdue.length} overdue record(s).`,
      recommendedAction: 'Block new assignment until inspection or service override is recorded.',
      affectedWorkflow: 'Vehicle assignment and maintenance scheduler',
    });
  }

  if (coldChain.length > 0) {
    anomalies.push({
      id: 'lft-cold-chain-watch',
      domain: 'cold-chain',
      severity: 'medium',
      title: 'Temperature-controlled shipment watch',
      location: coldChain.map((shipment) => `${shipment.pickup.city} to ${shipment.delivery.city}`).join(', '),
      source: 'Shipment cargo flags and live weather',
      detectedAt: new Date().toISOString(),
      evidence: `${coldChain.length} refrigerated or pharmaceutical shipment(s) in progress.`,
      recommendedAction: 'Monitor live weather and reefer temperature before leaving dock.',
      affectedWorkflow: 'Warehouse loading and driver trip',
    });
  }

  return anomalies;
}

async function fetchWeather(lat: number, lng: number) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lng));
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,rain,precipitation,wind_speed_10m');
  url.searchParams.set('forecast_days', '1');
  url.searchParams.set('timezone', 'auto');

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Open-Meteo returned ${response.status}`);
  const data = await response.json();
  return data.current || {};
}

async function fetchRoute(shipment: Shipment) {
  const coords = `${shipment.pickup.lng},${shipment.pickup.lat};${shipment.delivery.lng},${shipment.delivery.lat}`;
  const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=false`);
  if (!response.ok) throw new Error(`OSRM returned ${response.status}`);
  const data = await response.json();
  return data.routes?.[0] || null;
}

function createWeatherAnomaly(shipment: Shipment, weather: Record<string, number | string | undefined>): LiveAnomaly | null {
  const severity = scoreWeatherRisk(weather);
  if (severity === 'low') return null;

  const temperature = Number(weather.temperature_2m ?? 0);
  const rain = Number(weather.rain ?? weather.precipitation ?? 0);
  const wind = Number(weather.wind_speed_10m ?? 0);

  return {
    id: `lft-weather-${shipment.id}`,
    domain: 'route-weather',
    severity,
    title: shipment.cargo.temperatureControlled && temperature >= 34 ? 'Cold-chain heat exposure risk' : 'Route weather anomaly',
    location: `${shipment.pickup.city} to ${shipment.delivery.city}`,
    source: 'Open-Meteo Forecast API',
    detectedAt: String(weather.time || new Date().toISOString()),
    evidence: `Destination weather: ${temperature}C, rain ${rain} mm, wind ${wind} km/h.`,
    recommendedAction: shipment.cargo.temperatureControlled
      ? 'Verify reefer pre-cooling and add temperature checkpoint before dispatch.'
      : 'Update ETA buffer and warn the driver before the next leg.',
    affectedWorkflow: 'Route planning, live tracking, and customer ETA',
  };
}

function createRouteAnomaly(shipment: Shipment, route: { duration?: number; distance?: number } | null): LiveAnomaly | null {
  if (!route?.duration) return null;

  const promisedHours = Math.max((new Date(shipment.estimatedDelivery).getTime() - new Date(shipment.createdAt).getTime()) / 36e5, 1);
  const severity = scoreRouteAnomaly(route.duration, promisedHours * 3600);
  if (severity === 'low') return null;

  return {
    id: `lft-route-${shipment.id}`,
    domain: 'route-duration',
    severity,
    title: 'Abnormal route duration risk',
    location: `${shipment.pickup.city} to ${shipment.delivery.city}`,
    source: 'OSRM public route service',
    detectedAt: new Date().toISOString(),
    evidence: `OSRM route ${((route.distance || 0) / 1000).toFixed(0)} km, ${(route.duration / 3600).toFixed(1)} hr vs ${promisedHours.toFixed(1)} hr promise.`,
    recommendedAction: 'Recalculate ETA, add checkpoint call, and notify customer support if delay exceeds SLA.',
    affectedWorkflow: 'Fleet manager route planning and customer tracking',
  };
}

export async function getLiveRouteAnomalies(shipments: Shipment[] = mockShipments): Promise<LiveAnomaly[]> {
  const activeShipments = shipments.filter((shipment) => shipment.status !== 'delivered' && shipment.status !== 'cancelled').slice(0, 3);

  try {
    const live = await Promise.all(activeShipments.flatMap((shipment) => [
      fetchWeather(shipment.delivery.lat, shipment.delivery.lng).then((weather) => createWeatherAnomaly(shipment, weather)),
      fetchRoute(shipment).then((route) => createRouteAnomaly(shipment, route)),
    ]));

    return [...live.filter(Boolean) as LiveAnomaly[], ...createOperationalAnomalies()]
      .sort((a, b) => severityRank(b.severity) - severityRank(a.severity));
  } catch {
    return [fallbackRouteAnomaly(), ...createOperationalAnomalies()];
  }
}

export function hasGovernmentDataKey(): boolean {
  return Boolean((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_DATA_GOV_IN_API_KEY);
}
