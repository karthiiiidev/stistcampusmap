import type { FeatureCollection, Polygon } from 'geojson';
import { Coordinates } from '../types/campus';

/**
 * Verified STIST Campus Center Coordinates
 * Kazhakootam, Thiruvananthapuram, Kerala, India
 */
export const STIST_CAMPUS_CENTER: Coordinates = {
  lat: 8.5937,
  lng: 76.8912,
};

/**
 * STIST Campus Perimeter Coordinates
 * Defined directly from the surveyed perimeter locations in the repository:
 * - Main Gate (North-West)
 * - Node 2 / College Ground (North-East)
 * - Casting Yard & Node 8 (Far Eastern Perimeter Junction)
 * - Canteen (East)
 * - Staff Parking (South-East)
 * - Block A (Administrative Block - South-East)
 * - Block D (Department Block - South)
 * - Node 16 & Basketball Court (South-West)
 * - Node 4 (Western Spine)
 * - Node 1 (Student Parking & Western Perimeter)
 */
export const CAMPUS_PERIMETER_COORDINATES: Coordinates[] = [
  { lat: 8.596149, lng: 76.890553 }, // Main Gate (North-West Entrance)
  { lat: 8.595204, lng: 76.891358 }, // Node 2 (North Arterial)
  { lat: 8.595048, lng: 76.891735 }, // College Ground (North-East)
  { lat: 8.594510, lng: 76.892010 }, // Casting Yard
  { lat: 8.594389, lng: 76.892152 }, // Node 8 (Far Eastern Perimeter Junction)
  { lat: 8.594173, lng: 76.891927 }, // Canteen (East)
  { lat: 8.593685, lng: 76.891600 }, // Staff Parking (South-East)
  { lat: 8.593289, lng: 76.891544 }, // Block A (Administrative Block)
  { lat: 8.593120, lng: 76.891261 }, // Block D (Department Block - South)
  { lat: 8.593575, lng: 76.890941 }, // Node 16 (Block D West Courtyard)
  { lat: 8.593901, lng: 76.890651 }, // Basketball Court (South-West)
  { lat: 8.594802, lng: 76.890836 }, // Node 4 (Western Spine)
  { lat: 8.595421, lng: 76.890689 }, // Node 1 (Student Parking & Western Perimeter)
];

/**
 * Camera panning bounds for Leaflet map.
 * Strictly constrains camera movement to the STIST campus neighborhood,
 * preventing users from endlessly panning away into unrelated districts.
 */
export const STIST_MAP_BOUNDS = {
  southWest: { lat: 8.5905, lng: 76.8875 },
  northEast: { lat: 8.5985, lng: 76.8945 },
};

/**
 * STIST Campus Boundary GeoJSON FeatureCollection.
 * Coordinates are formatted as [longitude, latitude] per RFC 7946 standard.
 */
export const CAMPUS_BOUNDARY_GEOJSON: FeatureCollection<Polygon> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        name: 'St. Thomas Institute for Science and Technology (STIST) Campus Boundary',
        verified: true,
        institution: 'STIST Kazhakootam',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            ...CAMPUS_PERIMETER_COORDINATES.map(
              (c) => [c.lng, c.lat] as [number, number]
            ),
            [
              CAMPUS_PERIMETER_COORDINATES[0].lng,
              CAMPUS_PERIMETER_COORDINATES[0].lat,
            ] as [number, number],
          ],
        ],
      },
    },
  ],
};
