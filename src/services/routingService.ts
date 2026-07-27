/**
 * Real-World Routing & Geocoding Service
 * Uses OpenStreetMap Nominatim & OSRM (Open Source Routing Machine)
 * to fetch actual real-world road coordinates, distances, and geocoded locations.
 */

export interface GeocodedLocation {
  name: string;
  lat: number;
  lng: number;
  displayName: string;
}

export interface RealRouteResult {
  coordinates: [number, number][]; // [lat, lng] array following real roads
  distanceKm: number;
  durationHours: number;
}

// ─── Real-World Geocoding via Nominatim ──────────────────────────────────────
export async function geocodeCity(query: string): Promise<GeocodedLocation | null> {
  if (!query || query.trim().length < 2) return null;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en',
        'User-Agent': 'FleetTrackPro-LogisticsApp/1.0',
      },
    });

    if (!res.ok) return null;
    const data = await res.json();

    if (data && data.length > 0) {
      const item = data[0];
      return {
        name: query,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        displayName: item.display_name,
      };
    }
  } catch (err) {
    console.warn('Geocoding service unavailable, using fallback coordinates.', err);
  }

  return null;
}

// ─── Real-World Road Polyline via OSRM ───────────────────────────────────────
export async function fetchRealRoadRoute(waypoints: [number, number][]): Promise<RealRouteResult> {
  if (!waypoints || waypoints.length < 2) {
    return { coordinates: waypoints, distanceKm: 0, durationHours: 0 };
  }

  try {
    // OSRM expects coordinates formatted as "lng,lat;lng,lat;..."
    const coordString = waypoints.map(([lat, lng]) => `${lng},${lat}`).join(';');
    const url = `https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson`;

    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        // Convert OSRM [lng, lat] GeoJSON to Leaflet [lat, lng]
        const roadCoords: [number, number][] = route.geometry.coordinates.map(
          (c: [number, number]) => [c[1], c[0]] as [number, number]
        );

        const distanceKm = Math.round(route.distance / 1000);
        const durationHours = parseFloat((route.duration / 3600).toFixed(1));

        return {
          coordinates: roadCoords,
          distanceKm,
          durationHours,
        };
      }
    }
  } catch (err) {
    console.warn('OSRM Road Routing service unavailable, falling back to direct points.', err);
  }

  // Fallback: return direct waypoints if offline or API unavailable
  return {
    coordinates: waypoints,
    distanceKm: calculateApproxDistance(waypoints),
    durationHours: Math.round(calculateApproxDistance(waypoints) / 60),
  };
}

// Haversine formula distance helper
function calculateApproxDistance(pts: [number, number][]): number {
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [lat1, lon1] = pts[i];
    const [lat2, lon2] = pts[i + 1];
    const R = 6371; // Earth radius km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    total += R * c;
  }
  return Math.round(total);
}
