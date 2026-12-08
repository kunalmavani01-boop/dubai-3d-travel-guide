import { NODES, RouteLeg } from '../data/dubaiTransit';
import { bearingDeg, haversineKm, interpolateLatLng, LatLng } from './geo';

export interface RoutePoint {
  coords: LatLng;
  legIndex: number;
}

export interface LiveProgress {
  closestLegIndex: number;
  distanceToActiveLegKm: number;
  distanceToNextStopKm: number;
  distanceToFinalKm: number;
  isWithinDubaiKm: boolean;
  distanceFromDubaiCenterKm: number;
}

const DUBAI_CHECK_CENTER: LatLng = { lat: 25.18, lng: 55.27 };

export function getLegWaypoints(leg: RouteLeg): LatLng[] {
  const ids = [leg.fromId, ...(leg.viaIds ?? []), leg.toId];
  return ids.map((id) => NODES[id].coords);
}

export function getLegLengthKm(leg: RouteLeg): number {
  const pts = getLegWaypoints(leg);
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    total += haversineKm(pts[i], pts[i + 1]);
  }
  return total;
}

// Project point P onto segment AB in flat local approximation (accurate over Dubai distances)
function pointToSegmentKm(p: LatLng, a: LatLng, b: LatLng): number {
  const cosLat = Math.cos(((a.lat + b.lat) * 0.5 * Math.PI) / 180);
  const ax = a.lng * cosLat;
  const ay = a.lat;
  const bx = b.lng * cosLat;
  const by = b.lat;
  const px = p.lng * cosLat;
  const py = p.lat;

  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = 0;
  if (lenSq > 1e-12) {
    t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  }
  const proj: LatLng = {
    lat: a.lat + (b.lat - a.lat) * t,
    lng: a.lng + (b.lng - a.lng) * t,
  };
  return haversineKm(p, proj);
}

export function evaluateLiveProgress(
  userCoords: LatLng,
  legs: RouteLeg[],
  currentLegIndex: number
): LiveProgress {
  const distFromCenter = haversineKm(userCoords, DUBAI_CHECK_CENTER);
  const isWithinDubaiKm = distFromCenter <= 85;

  let bestLegIdx = currentLegIndex;
  let bestDist = Infinity;

  legs.forEach((leg, idx) => {
    const pts = getLegWaypoints(leg);
    let minSegDist = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = pointToSegmentKm(userCoords, pts[i], pts[i + 1]);
      if (d < minSegDist) minSegDist = d;
    }
    // Slight preference for current or next leg when distances are very close at interchanges
    const bias = idx === currentLegIndex || idx === currentLegIndex + 1 ? -0.05 : 0;
    if (minSegDist + bias < bestDist) {
      bestDist = minSegDist;
      bestLegIdx = idx;
    }
  });

  const activeLeg = legs[currentLegIndex] ?? legs[0];
  const nextStopCoords = NODES[activeLeg.toId].coords;
  const finalCoords = NODES[legs[legs.length - 1].toId].coords;

  return {
    closestLegIndex: bestLegIdx,
    distanceToActiveLegKm: Math.max(0, bestDist),
    distanceToNextStopKm: haversineKm(userCoords, nextStopCoords),
    distanceToFinalKm: haversineKm(userCoords, finalCoords),
    isWithinDubaiKm,
    distanceFromDubaiCenterKm: distFromCenter,
  };
}

export interface SimulatedSample {
  coords: LatLng;
  legIndex: number;
  headingDeg: number;
}

export function sampleRouteAtProgress(legs: RouteLeg[], progress01: number): SimulatedSample {
  const clamped = Math.max(0, Math.min(1, progress01));
  const legLengths = legs.map((l) => Math.max(0.1, getLegLengthKm(l)));
  const totalLen = legLengths.reduce((acc, v) => acc + v, 0);

  let targetDist = clamped * totalLen;
  let legIndex = 0;

  while (legIndex < legs.length - 1 && targetDist > legLengths[legIndex]) {
    targetDist -= legLengths[legIndex];
    legIndex++;
  }

  const pts = getLegWaypoints(legs[legIndex]);
  const segLengths: number[] = [];
  let legSum = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.max(0.01, haversineKm(pts[i], pts[i + 1]));
    segLengths.push(d);
    legSum += d;
  }

  let segTarget = (targetDist / legLengths[legIndex]) * legSum;
  let segIdx = 0;
  while (segIdx < segLengths.length - 1 && segTarget > segLengths[segIdx]) {
    segTarget -= segLengths[segIdx];
    segIdx++;
  }

  const localT = Math.max(0, Math.min(1, segTarget / segLengths[segIdx]));
  const a = pts[segIdx];
  const b = pts[segIdx + 1];

  return {
    coords: interpolateLatLng(a, b, localT),
    legIndex,
    headingDeg: bearingDeg(a, b),
  };
}

export function getLegMidProgress(legs: RouteLeg[], targetLegIndex: number): number {
  const legLengths = legs.map((l) => Math.max(0.1, getLegLengthKm(l)));
  const totalLen = legLengths.reduce((acc, v) => acc + v, 0);
  let before = 0;
  for (let i = 0; i < targetLegIndex && i < legLengths.length; i++) {
    before += legLengths[i];
  }
  const mid = before + (legLengths[targetLegIndex] ?? 0) * 0.15;
  return Math.max(0, Math.min(1, mid / totalLen));
}
