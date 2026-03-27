#!/usr/bin/env node
/**
 * Generate SITAC symbol assets from SVGs:
 *
 * 1. Sprite sheets for web (MapLibre/Mapbox GL JS):
 *    sprites/sitac@1x.png + .json, sprites/sitac@2x.png + .json
 *
 * 2. Individual PNGs for React Native (@rnmapbox/maps):
 *    individual/{id}.png (@1x), {id}@2x.png, {id}@3x.png
 *
 * 3. Metadata JSON for anchor points and categories:
 *    sprites/sitac-metadata.json
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SYMBOLS_DIR = path.resolve(__dirname, '../../symbols/svg');
const CATALOG_PATH = path.resolve(__dirname, '../../catalog.json');
const SPRITES_DIR = path.resolve(__dirname, '../sprites');
const INDIVIDUAL_DIR = path.resolve(__dirname, '../individual');

// Web sprite sheet sizes
const SPRITE_SIZES = {
  '1x': 48,
  '2x': 96,
};

// React Native individual icon sizes
const INDIVIDUAL_SIZES = {
  '': 48,       // @1x (no suffix)
  '@2x': 96,    // @2x
  '@3x': 144,   // @3x
};

// Anchor points: most symbols are center-anchored.
// Flags/poles are bottom-anchored, arrows anchor at tail.
// anchor: Mapbox GL icon-anchor value
// anchorOffset: [x, y] for RN MarkerView (0-1 range, [0,0]=top-left)
const ANCHOR_MAP = {
  'center':       [0.5, 0.5],
  'bottom':       [0.5, 1],
  'bottom-left':  [0, 1],
  'bottom-right': [1, 1],
  'top':          [0.5, 0],
  'left':         [0, 0.5],
  'right':        [1, 0.5],
};

const ANCHOR_OVERRIDES = {
  'command-post': { anchor: 'bottom-left' },
  'spot-ignition': { anchor: 'bottom' },
};

async function collectSymbols() {
  const categories = fs.readdirSync(SYMBOLS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort();

  const symbols = [];
  for (const cat of categories) {
    const catDir = path.join(SYMBOLS_DIR, cat);
    const files = fs.readdirSync(catDir).filter(f => f.endsWith('.svg')).sort();
    for (const file of files) {
      symbols.push({
        id: path.basename(file, '.svg'),
        category: cat,
        path: path.join(catDir, file),
      });
    }
  }
  return { symbols, categories };
}

async function renderSvg(svgPath, size) {
  const svgData = fs.readFileSync(svgPath);
  return sharp(svgData, { density: 300 })
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
}

async function generateSpriteSheets(symbols) {
  console.log('\n=== Sprite Sheets (web) ===');

  fs.mkdirSync(SPRITES_DIR, { recursive: true });

  for (const [label, size] of Object.entries(SPRITE_SIZES)) {
    console.log(`\nGenerating @${label} (${size}px per icon)...`);

    const cols = Math.ceil(Math.sqrt(symbols.length));
    const rows = Math.ceil(symbols.length / cols);
    const sheetWidth = cols * size;
    const sheetHeight = rows * size;

    console.log(`  Grid: ${cols}x${rows} = ${sheetWidth}x${sheetHeight}px`);

    const buffers = [];
    for (const sym of symbols) {
      buffers.push(await renderSvg(sym.path, size));
    }

    const composites = buffers.map((buf, i) => ({
      input: buf,
      left: (i % cols) * size,
      top: Math.floor(i / cols) * size,
    }));

    const sheet = await sharp({
      create: { width: sheetWidth, height: sheetHeight, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite(composites)
      .png()
      .toBuffer();

    const pixelRatio = label === '2x' ? 2 : 1;
    const spriteJson = {};
    symbols.forEach((sym, i) => {
      spriteJson[sym.id] = {
        x: (i % cols) * size,
        y: Math.floor(i / cols) * size,
        width: size,
        height: size,
        pixelRatio,
      };
    });

    const pngPath = path.join(SPRITES_DIR, `sitac@${label}.png`);
    const jsonPath = path.join(SPRITES_DIR, `sitac@${label}.json`);
    fs.writeFileSync(pngPath, sheet);
    fs.writeFileSync(jsonPath, JSON.stringify(spriteJson, null, 2) + '\n');
    console.log(`  Wrote ${pngPath} (${(sheet.length / 1024).toFixed(1)}KB)`);
    console.log(`  Wrote ${jsonPath}`);
  }
}

async function generateIndividualPngs(symbols) {
  console.log('\n=== Individual PNGs (React Native) ===');

  fs.mkdirSync(INDIVIDUAL_DIR, { recursive: true });

  let count = 0;
  for (const sym of symbols) {
    for (const [suffix, size] of Object.entries(INDIVIDUAL_SIZES)) {
      const png = await renderSvg(sym.path, size);
      const filename = `${sym.id}${suffix}.png`;
      fs.writeFileSync(path.join(INDIVIDUAL_DIR, filename), png);
      count++;
    }
  }

  console.log(`  Wrote ${count} files (${symbols.length} symbols x ${Object.keys(INDIVIDUAL_SIZES).length} sizes)`);
  console.log(`  Output: ${INDIVIDUAL_DIR}`);
}

function generateMetadata(symbols) {
  console.log('\n=== Metadata ===');

  // Read catalog for extra info
  let catalogSymbols = {};
  try {
    const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
    for (const cat of catalog.categories) {
      for (const sym of cat.symbols) {
        catalogSymbols[sym.id] = sym;
      }
    }
  } catch (e) {
    console.warn('  Warning: could not read catalog.json, using defaults');
  }

  const metadata = {};
  for (const sym of symbols) {
    const catSym = catalogSymbols[sym.id] || {};
    const override = ANCHOR_OVERRIDES[sym.id] || {};

    const anchor = override.anchor || 'center';
    metadata[sym.id] = {
      category: sym.category,
      type: catSym.type || 'point',
      color: catSym.color || 'black',
      anchor,
      anchorOffset: ANCHOR_MAP[anchor] || [0.5, 0.5],
    };
  }

  const metaPath = path.join(SPRITES_DIR, 'sitac-metadata.json');
  fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2) + '\n');
  console.log(`  Wrote ${metaPath} (${Object.keys(metadata).length} symbols)`);
}

async function main() {
  console.log('SITAC Asset Generator');
  console.log(`Source: ${SYMBOLS_DIR}`);

  const { symbols } = await collectSymbols();
  console.log(`Found ${symbols.length} symbols`);

  await generateSpriteSheets(symbols);
  await generateIndividualPngs(symbols);
  generateMetadata(symbols);

  console.log('\nDone!');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
