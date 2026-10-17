/**
 * Map Configuration & Provider Endpoints
 *
 * CARTO rastertiles endpoint with API key:
 *   - z15–z18: ✅ Returns real dark tiles (6–12 KB PNG)
 *   - z19:     ❌ Returns HTTP 403 Forbidden (key does not have z19 entitlement)
 *   - Without key: Returns 2.5 KB watermarked placeholder ("API KEY REQUIRED")
 *
 * API key is loaded from VITE_CARTO_API_KEY in .env / .env.local
 */

export const CARTO_API_KEY: string = import.meta.env.VITE_CARTO_API_KEY ?? '';

/**
 * Returns the CARTO Dark Matter raster tile URL with API key.
 *
 * URL format: https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=KEY
 *
 * maxNativeZoom must be set to 18 on the Leaflet TileLayer — z19 returns
 * HTTP 403 with this key. Leaflet upscales z18 tiles when the user zooms to 19.
 */
export function getCartoDarkTileUrl(): string {
  const base = 'https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png';
  if (CARTO_API_KEY) {
    // Do NOT use encodeURIComponent — the key contains only safe characters
    // and encoding it (e.g. _ → %5F) breaks CARTO's key validation.
    return `${base}?key=${CARTO_API_KEY}`;
  }
  // Fallback: no key → CARTO serves a 2.5 KB "API KEY REQUIRED" placeholder.
  // This branch only runs if VITE_CARTO_API_KEY is missing from .env.
  return base;
}

/** Confirmed max native zoom with current API key (z19 → HTTP 403) */
export const CARTO_DARK_MAX_NATIVE_ZOOM = 18;
