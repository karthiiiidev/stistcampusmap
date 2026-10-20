import { Coordinates } from '../types/campus';
import { CAMPUS_PERIMETER_COORDINATES, STIST_CAMPUS_CENTER } from '../data/campusBoundary';
import { calculateHaversineDistance, formatDistance } from './distance';

/**
 * Result of campus location verification
 */
export interface CampusVerificationResult {
  isInside: boolean;
  status: 'verified_inside' | 'outside' | 'inaccurate';
  accuracyMeters: number | null;
  distanceToBoundaryMeters: number;
  message: string;
}

/**
 * Standard Ray-Casting algorithm to check if a geographic coordinate (lat, lng)
 * lies inside a polygon formed by coordinates.
 *
 * Algorithm: counts the number of times a horizontal ray from the point intersects
 * the polygon edges. An odd number of intersections means the point is inside.
 */
export function isPointInPolygon(
  point: Coordinates,
  polygon: Coordinates[]
): boolean {
  if (polygon.length < 3) return false;

  let inside = false;
  const x = point.lng;
  const y = point.lat;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    // Check if horizontal ray crosses edge (j, i)
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;

    if (intersect) {
      inside = !inside;
    }
  }

  return inside;
}

/**
 * Calculates perpendicular / minimum distance in meters from a point to a line segment [p1, p2].
 */
function distanceToSegmentMeters(
  p: Coordinates,
  p1: Coordinates,
  p2: Coordinates
): number {
  const d12 = calculateHaversineDistance(p1, p2);
  if (d12 === 0) return calculateHaversineDistance(p, p1);

  // Approximate projection on Cartesian plane around local origin
  const x0 = p.lng, y0 = p.lat;
  const x1 = p1.lng, y1 = p1.lat;
  const x2 = p2.lng, y2 = p2.lat;

  const dx = x2 - x1;
  const dy = y2 - y1;

  // Projection scalar t
  let t = ((x0 - x1) * dx + (y0 - y1) * dy) / (dx * dx + dy * dy);
  t = Math.max(0, Math.min(1, t));

  const proj: Coordinates = {
    lat: y1 + t * dy,
    lng: x1 + t * dx,
  };

  return calculateHaversineDistance(p, proj);
}

/**
 * Calculates minimum distance in meters from a point to the campus boundary polygon.
 */
export function distanceToPolygonBoundary(
  point: Coordinates,
  polygon: Coordinates[] = CAMPUS_PERIMETER_COORDINATES
): number {
  let minDistance = Infinity;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const dist = distanceToSegmentMeters(point, polygon[j], polygon[i]);
    if (dist < minDistance) {
      minDistance = dist;
    }
  }

  return minDistance;
}

/**
 * Verifies whether the reported GPS coordinates are reliably inside the STIST campus boundary.
 *
 * Rules:
 * 1. Low accuracy (> 150m): Cannot reliably prove location.
 * 2. Point inside polygon: Verified.
 * 3. Point near boundary (<= 25m) with reasonable accuracy (<= 40m):
 *    Accounts for entrance gates, perimeter walls, and GPS edge jitter.
 * 4. Outside boundary (> 25m): Denied.
 */
export function verifyCampusLocation(
  coords: Coordinates,
  accuracyMeters?: number | null
): CampusVerificationResult {
  const accuracy = accuracyMeters ?? null;
  const distToCenter = calculateHaversineDistance(coords, STIST_CAMPUS_CENTER);
  const distToBoundary = distanceToPolygonBoundary(coords);
  const isDirectlyInside = isPointInPolygon(coords, CAMPUS_PERIMETER_COORDINATES);

  // Check for severe GPS inaccuracy
  if (accuracy !== null && accuracy > 150) {
    return {
      isInside: false,
      status: 'inaccurate',
      accuracyMeters: accuracy,
      distanceToBoundaryMeters: Math.round(distToBoundary),
      message: `Your GPS accuracy is currently low (~${Math.round(accuracy)}m uncertainty). Please enable Wi-Fi or step outdoors for a clearer GPS lock, then try again.`,
    };
  }

  // Inside verified perimeter
  if (isDirectlyInside) {
    return {
      isInside: true,
      status: 'verified_inside',
      accuracyMeters: accuracy,
      distanceToBoundaryMeters: 0,
      message: 'Verified inside STIST campus.',
    };
  }

  // Near perimeter allowance (e.g. at the Main Gate arch or adjacent entrance walkway)
  const BOUNDARY_TOLERANCE_METERS = 25;
  const ACCEPTABLE_ACCURACY_METERS = 45;

  if (
    distToBoundary <= BOUNDARY_TOLERANCE_METERS &&
    (accuracy === null || accuracy <= ACCEPTABLE_ACCURACY_METERS)
  ) {
    return {
      isInside: true,
      status: 'verified_inside',
      accuracyMeters: accuracy,
      distanceToBoundaryMeters: Math.round(distToBoundary),
      message: 'Verified at STIST campus entrance/perimeter.',
    };
  }

  // Outside campus boundary
  return {
    isInside: false,
    status: 'outside',
    accuracyMeters: accuracy,
    distanceToBoundaryMeters: Math.round(distToBoundary),
    message: `You are outside the STIST campus boundary (~${formatDistance(distToBoundary)} away).`,
  };
}
