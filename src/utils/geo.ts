// Local tangent-plane projection centered on central Dubai so real GPS (lat, lng)
// maps smoothly to 3D world coordinates (X = East-West, Z = North-South, Y = Up).

export interface LatLng {
  lat: number;
  lng: number;
}

export interface WorldPoint {
  x: number;
  z: number;
}

// Reference center near Downtown / Creek corridor
export const DUBAI_ORIGIN: LatLng = {
  lat: 25.18,
  lng: 55.27,
};

// Scale: 1 km = 1.6 world units (comfortable 3D viewing across ~45 km Dubai span)
export const KM_TO_WORLD = 1.6;
const DEG_TO_RAD = Math.PI / 180;
const EARTH_RADIUS_KM = 6371;
const COS_ORIGIN_LAT = Math.cos(DUBAI_ORIGIN.lat * DEG_TO_RAD);

export function latLngToWorld(lat: number, lng: number): WorldPoint {
  const dxKm = (lng - DUBAI_ORIGIN.lng) * DEG_TO_RAD * EARTH_RADIUS_KM * COS_ORIGIN_LAT;
  const dzKm = -(lat - DUBAI_ORIGIN.lat) * DEG_TO_RAD * EARTH_RADIUS_KM; // North = -Z in Three.js
  return {
    x: dxKm * KM_TO_WORLD,
    z: dzKm * KM_TO_WORLD,
  };
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(a.lat * DEG_TO_RAD) * Math.cos(b.lat * DEG_TO_RAD) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

export function bearingDeg(from: LatLng, to: LatLng): number {
  const lat1 = from.lat * DEG_TO_RAD;
  const lat2 = to.lat * DEG_TO_RAD;
  const dLng = (to.lng - from.lng) * DEG_TO_RAD;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function interpolateLatLng(a: LatLng, b: LatLng, t: number): LatLng {
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lng: a.lng + (b.lng - a.lng) * t,
  };
}
