#!/usr/bin/env node
/**
 * Generate Mapbox/MapLibre compatible sprite sheets from SITAC SVGs.
 *
 * Produces:
 * - sprites/sitac@1x.png + sprites/sitac@1x.json
 * - sprites/sitac@2x.png + sprites/sitac@2x.json
 *
 * Uses simple grid packing (symbols are all 64x64 viewBox).
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SYMBOLS_DIR = path.resolve(__dirname, '../../symbols/svg');
const OUTPUT_DIR = path.resolve(__dirname, '../sprites');

const SIZES = {
  '1x': 48,
  '2x': 96,
};

async function main() {
  console.log('Generating SITAC sprite sheets...');
  console.log(`Source: ${SYMBOLS_DIR}`);
  console.log(`Output: ${OUTPUT_DIR}`);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  // Collect all SVG files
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

  console.log(`Found ${symbols.length} symbols across ${categories.length} categories`);

  for (const [label, size] of Object.entries(SIZES)) {
    console.log(`\nGenerating @${label} (${size}px per icon)...`);

    // Grid layout: figure out how many columns
    const cols = Math.ceil(Math.sqrt(symbols.length));
    const rows = Math.ceil(symbols.length / cols);
    const sheetWidth = cols * size;
    const sheetHeight = rows * size;

    console.log(`  Grid: ${cols}x${rows} = ${sheetWidth}x${sheetHeight}px`);

    // Render each SVG to a PNG buffer at the target size
    const buffers = [];
    for (const sym of symbols) {
      const svgData = fs.readFileSync(sym.path);
      const png = await sharp(svgData, { density: 300 })
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
      buffers.push(png);
    }

    // Composite all icons onto a single sheet
    const composites = buffers.map((buf, i) => ({
      input: buf,
      left: (i % cols) * size,
      top: Math.floor(i / cols) * size,
    }));

    const sheet = await sharp({
      create: {
        width: sheetWidth,
        height: sheetHeight,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite(composites)
      .png()
      .toBuffer();

    // Build sprite JSON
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

    // Write outputs
    const pngPath = path.join(OUTPUT_DIR, `sitac@${label}.png`);
    const jsonPath = path.join(OUTPUT_DIR, `sitac@${label}.json`);
    fs.writeFileSync(pngPath, sheet);
    fs.writeFileSync(jsonPath, JSON.stringify(spriteJson, null, 2) + '\n');
    console.log(`  Wrote ${pngPath} (${(sheet.length / 1024).toFixed(1)}KB)`);
    console.log(`  Wrote ${jsonPath}`);
  }

  console.log('\nDone!');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
