/**
 * SITAC Maps — SITAC wildfire symbology for MapLibre GL JS / Mapbox GL JS
 *
 * @module sitac-maps
 */

export interface SitacSpriteOptions {
  /** Base URL where sprite files are hosted. Defaults to bundled sprites. */
  spriteUrl?: string;
  /** Pixel ratio for sprite selection (1 or 2). Defaults to window.devicePixelRatio. */
  pixelRatio?: number;
}

export interface SitacLayerOptions {
  /** GeoJSON property name containing the SITAC symbol ID. Default: 'sitac_symbol' */
  iconField?: string;
  /** GeoJSON property name for planned/active status. Default: 'sitac_status' */
  statusField?: string;
  /** Base icon size. Default: 0.5 */
  iconSize?: number;
}

/**
 * SITAC symbol IDs grouped by category
 */
export const SITAC_SYMBOLS = {
  operatingArea: [
    'sector-delimitation', 'road-normal', 'road-limited', 'road-oneway',
    'road-closed', 'slope-slight', 'slope-moderate', 'slope-steep',
    'powerline-on', 'powerline-off'
  ],
  waterPoints: ['water-ground', 'water-helicopter', 'water-airplane'],
  sensitivePoints: [
    'helispot', 'obstacle-horizontal', 'obstacle-vertical', 'danger-fire',
    'sensitive-generic', 'sensitive-cbrn', 'sensitive-fire', 'sensitive-human',
    'sensitive-wui'
  ],
  resourcesMeans: [
    'ground-vehicle', 'ground-unit', 'ground-group', 'ground-column',
    'command-post', 'law-enforcement', 'health-services', 'aerial-airplane',
    'aerial-helicopter', 'transit-point', 'infrastructure'
  ],
  fireEvolution: [
    'fire-outline', 'fire-direction-main', 'fire-flank-fast', 'fire-flank-slow',
    'ignition-point', 'fire-front', 'wind-weak', 'wind-moderate', 'wind-strong',
    'fire-type-ground', 'fire-type-surface', 'fire-type-crown'
  ],
  firefightingActions: [
    'aerial-water-heli', 'aerial-retardant-heli', 'aerial-water-plane',
    'aerial-retardant-plane', 'recon', 'line-defence', 'perimeter-defence',
    'containment-attack', 'hotspot-attack', 'anchor-point', 'spot-ignition',
    'line-ignition'
  ],
  evacuation: ['evacuation', 'escape-route', 'safe-zone']
} as const;

/** All SITAC symbol IDs as a flat array */
export const ALL_SYMBOLS = Object.values(SITAC_SYMBOLS).flat();

/**
 * Load SITAC symbol sprites into a MapLibre/Mapbox map instance.
 *
 * @param map - A MapLibre GL JS or Mapbox GL JS map instance
 * @param options - Sprite loading options
 */
export async function addSitacSprites(
  map: any,
  options: SitacSpriteOptions = {}
): Promise<void> {
  // TODO: Implement sprite loading
  // 1. Fetch sprite JSON and PNG
  // 2. Create ImageBitmap from PNG
  // 3. For each symbol in sprite JSON, call map.addImage()
  console.warn('sitac-maps: addSitacSprites is not yet implemented');
}

/**
 * Add SITAC symbol layers to a map for a given GeoJSON source.
 *
 * @param map - A MapLibre GL JS or Mapbox GL JS map instance
 * @param sourceId - The ID of a GeoJSON source already added to the map
 * @param options - Layer configuration options
 */
export function addSitacLayers(
  map: any,
  sourceId: string,
  options: SitacLayerOptions = {}
): void {
  const {
    iconField = 'sitac_symbol',
    statusField = 'sitac_status',
    iconSize = 0.5
  } = options;

  // TODO: Implement layer creation
  // Add a symbol layer that uses the SITAC sprites
  map.addLayer({
    id: `sitac-symbols-${sourceId}`,
    type: 'symbol',
    source: sourceId,
    layout: {
      'icon-image': ['get', iconField],
      'icon-size': iconSize,
      'icon-allow-overlap': true
    }
  });
}
