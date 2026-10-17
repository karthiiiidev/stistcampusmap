/**
 * Map Configuration & Provider Endpoints
 * Loads API credentials via local environment configuration (VITE_CARTO_API_KEY)
 */

export const CARTO_API_KEY: string = import.meta.env.VITE_CARTO_API_KEY || '';

/**
 * Returns the CARTO Dark Matter raster tile URL.
 * Official CARTO documentation specifies appending `?key=YOUR_API_KEY` to remove
 * the "API KEY REQUIRED" watermark on raster (PNG) basemaps.
 */
export function getCartoDarkTileUrl(): string {
  const baseUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png';
  if (CARTO_API_KEY) {
    return `${baseUrl}?key=${encodeURIComponent(CARTO_API_KEY)}`;
  }
  return baseUrl;
}
