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
  /** Base icon size. Default: 0.5 */
  iconSize?: number;
  /**
   * GeoJSON property name for the identifier/callsign per CWA SITAC spec (e.g. 'CAN S-64').
   * This is considered part of the symbol — always rendered tight below the icon.
   * Default: 'sitac_label'. Set to null to disable.
   */
  labelField?: string | null;
  /**
   * GeoJSON property name for the human-readable descriptive name (e.g. 'Aerial (rotary wing)').
   * Rendered further below, intended to be user-toggleable.
   * Default: 'sitac_name'. Set to null to disable.
   */
  nameField?: string | null;
  /** Label/name font size in pixels. Default: 11 */
  labelSize?: number;
  /**
   * GeoJSON property name containing a clockwise bearing in degrees (0 = north).
   * Used to rotate directional symbols (wind arrows, fire direction, etc.) to their
   * actual geographic heading. Non-directional symbols should omit this property.
   * Default: 'sitac_bearing'. Set to null to disable rotation.
   */
  bearingField?: string | null;
}

export interface SitacLayerIds {
  /** Layer ID for the icon + identifier label layer */
  symbolLayerId: string;
  /** Layer ID for the descriptive name layer, or null if nameField is null */
  nameLayerId: string | null;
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
    'aerial-helicopter', 'transit-point', 'infrastructure',
    'infrastructure-mmp', 'infrastructure-vmp', 'infrastructure-mh', 'infrastructure-hsp',
    'infrastructure-mor', 'infrastructure-vet', 'infrastructure-rest', 'infrastructure-p',
    'infrastructure-mec', 'infrastructure-oil', 'infrastructure-elec', 'infrastructure-foam',
    'infrastructure-ret'
  ],
  fireEvolution: [
    'fire-outline', 'fire-direction-main', 'fire-flank-fast', 'fire-flank-slow',
    'ignition-point', 'fire-front', 'wind-weak', 'wind-moderate', 'wind-strong',
    'fire-type-ground', 'fire-type-surface', 'fire-type-crown',
    'fire-type-ground-surface', 'fire-type-ground-crown', 'fire-type-surface-crown', 'fire-type-all'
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
 * Creates up to two layers:
 * - **symbol layer**: icon + identifier label (sitac_label), always visible, tight below icon
 * - **name layer**: descriptive label (sitac_name), further below, consumer can toggle visibility
 *
 * @param map - A MapLibre GL JS or Mapbox GL JS map instance
 * @param sourceId - The ID of a GeoJSON source already added to the map
 * @param options - Layer configuration options
 * @returns Layer IDs — use nameLayerId to toggle descriptive label visibility
 */
export function addSitacLayers(
  map: any,
  sourceId: string,
  options: SitacLayerOptions = {}
): SitacLayerIds {
  const {
    iconField = 'sitac_symbol',
    iconSize = 0.5,
    labelField = 'sitac_label',
    nameField = 'sitac_name',
    labelSize = 11,
    bearingField = 'sitac_bearing',
  } = options;

  const symbolLayerId = `sitac-symbols-${sourceId}`;
  const nameLayerId = nameField !== null ? `sitac-names-${sourceId}` : null;

  // Layer 1: icon + identifier label (tight, always on)
  const symbolLayout: Record<string, any> = {
    'icon-image': ['get', iconField],
    'icon-size': iconSize,
    'icon-allow-overlap': true,
    ...(bearingField !== null && {
      'icon-rotate': ['coalesce', ['get', bearingField], 0],
      'icon-rotation-alignment': 'map',
    }),
  };
  const symbolPaint: Record<string, any> = {};

  if (labelField !== null) {
    symbolLayout['text-field'] = ['coalesce', ['get', labelField], ''];
    symbolLayout['text-font'] = ['Open Sans Regular', 'Arial Unicode MS Regular'];
    symbolLayout['text-size'] = labelSize;
    symbolLayout['text-offset'] = [0, 0.84];
    symbolLayout['text-anchor'] = 'top';
    symbolLayout['text-allow-overlap'] = true;
    symbolPaint['text-color'] = '#222222';
    symbolPaint['text-halo-color'] = '#ffffff';
    symbolPaint['text-halo-width'] = 1.5;
  }

  map.addLayer({ id: symbolLayerId, type: 'symbol', source: sourceId, layout: symbolLayout, paint: symbolPaint });

  // Layer 2: descriptive name (further below, toggleable)
  if (nameField !== null) {
    map.addLayer({
      id: nameLayerId!,
      type: 'symbol',
      source: sourceId,
      layout: {
        'text-field': ['coalesce', ['get', nameField], ''],
        'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
        'text-size': labelSize - 1,
        // offset below identifier label (if present) or directly below icon
        'text-offset': labelField !== null
          ? ['case', ['has', labelField], ['literal', [0, 2.6]], ['literal', [0, 1.4]]]
          : [0, 1.4],
        'text-anchor': 'top',
        'text-optional': true,
      },
      paint: {
        'text-color': '#666666',
        'text-halo-color': '#ffffff',
        'text-halo-width': 1.5,
      },
    });
  }

  return { symbolLayerId, nameLayerId };
}
