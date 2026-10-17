import { Coordinates, WalkingNode } from '../types/campus';

/**
 * Calculates the great-circle distance between two points using the Haversine formula (in meters).
 */
export function calculateHaversineDistance(
  coord1: Coordinates,
  coord2: Coordinates
): number {
  const R = 6371000; // Earth's mean radius in meters
  const dLat = toRadians(coord2.lat - coord1.lat);
  const dLng = toRadians(coord2.lng - coord1.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.lat)) *
      Math.cos(toRadians(coord2.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates estimated walking time in minutes based on average pedestrian speed (1.25 m/s or 4.5 km/h).
 */
export function estimateWalkingMinutes(distanceMeters: number): number {
  const WALKING_SPEED_METERS_PER_MINUTE = 75; // ~4.5 km/h
  const minutes = Math.ceil(distanceMeters / WALKING_SPEED_METERS_PER_MINUTE);
  return Math.max(1, minutes);
}

/**
 * Formats distance nicely (e.g., "65 m" or "1.2 km").
 */
export function formatDistance(distanceMeters: number): string {
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }
  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

/**
 * Finds the closest walking path node to a given coordinate,
 * respecting GPS accuracy radius and max snap distance.
 */
export function findNearestWalkingNode(
  coord: Coordinates,
  nodes: WalkingNode[],
  maxSnapDistanceMeters: number = 80,
  gpsAccuracyMeters?: number | null
): { node: WalkingNode; distance: number } | null {
  if (!nodes || nodes.length === 0) return null;

  // If GPS accuracy is poor (> 100m), clamp snapping threshold to prevent erratic snaps
  const effectiveThreshold =
    gpsAccuracyMeters && gpsAccuracyMeters > 50
      ? Math.min(maxSnapDistanceMeters, gpsAccuracyMeters * 1.2)
      : maxSnapDistanceMeters;

  let closestNode: WalkingNode | null = null;
  let minDistance = Infinity;

  for (const node of nodes) {
    const dist = calculateHaversineDistance(coord, {
      lat: node.lat,
      lng: node.lng,
    });
    if (dist < minDistance && dist <= effectiveThreshold) {
      minDistance = dist;
      closestNode = node;
    }
  }

  if (closestNode) {
    return { node: closestNode, distance: minDistance };
  }

  return null;
}
