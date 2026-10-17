import type { FeatureCollection, Polygon } from 'geojson';

/**
 * STIST Campus Boundary GeoJSON
 *
 * SPECIFICATION RULE:
 * "Keep the campus boundary configurable using GeoJSON.
 *  Do not fabricate the boundary if its geometry has not been collected."
 *
 * This configuration holds null until official campus perimeter surveying is submitted.
 */
export const CAMPUS_BOUNDARY_GEOJSON: FeatureCollection<Polygon> | null = null;
