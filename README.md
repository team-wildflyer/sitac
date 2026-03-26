# SITAC — Open-Source Wildfire Symbology

Open-source implementation of the **SITAC (SITuation TACtique)** symbology system for wildfire and forest fire incident management, following the **CEN Workshop Agreement (CWA SITAC:2023)**.

## What is SITAC?

SITAC is a standardized tactical symbology system originally developed by the French Fire Service and adopted across Europe. It provides a common visual language for mapping wildfire situations, coordinating resources, planning operations, and describing terrain.

## Repository Structure

```
sitac/
├── catalog.json          # Machine-readable symbol catalog with metadata
├── symbols/              # SVG and PNG symbol library
│   ├── svg/              # Source SVGs (64×64 viewBox)
│   ├── png/              # Pre-rendered PNGs (24–256px)
│   └── scripts/          # PNG generation from SVGs
├── maplib/               # MapLibre / Mapbox GL JS integration
│   ├── src/              # TypeScript library (addSitacSprites, addSitacLayers)
│   ├── scripts/          # Sprite sheet generation
│   ├── sprites/          # Generated sprite sheets
│   └── demo/             # Interactive demo map
├── review-app.html       # Symbol review & approval tool
└── reference/            # CWA PDF & extracted images (gitignored, not distributed)
```

## Symbol Categories

| Category | Count | Description |
|---|---|---|
| `operating-area` | 10 | Roads, slopes, power lines, sector delimitation |
| `water-points` | 3 | Water sources for ground vehicles, helicopters, airplanes |
| `sensitive-points` | 9 | Helispot, obstacles, danger sources, sensitive points |
| `resources-means` | 11 | Ground forces, command post, police, health, aerial, infrastructure |
| `fire-evolution` | 12 | Fire outline, propagation, ignition, fire front, wind, fire types |
| `firefighting-actions` | 12 | Aerial drops, recon, line/perimeter defence, containment, ignitions |
| `evacuation` | 3 | Evacuation area, escape route, safe zone |

**Total: 60 symbols**

## Design Principles

Following the CWA specification:

- **5 Colors**: Black (generic), Green (rescue), Blue (water), Red (fire), Orange (CBRNe)
- **Solid lines** = ongoing/active; **Dashed lines** = planned
- **Shapes encode meaning**: Rectangle = resources, Triangle up = danger, Triangle down = sensitive point, Circle = place/point, Star = incident, Flag = command post

## Quick Start

```bash
# Review symbols
open review-app.html

# Generate sprites for MapLibre
cd maplib && npm install && npm run build:sprites

# Run the demo map
npm run dev
```

## Legal Note

This library contains **original SVG artwork** created from scratch based on the geometric descriptions in the publicly available CEN Workshop Agreement specification. The symbols implement a public standard — they are not copies of any copyrighted material.

The original CWA PDF document is copyrighted by CEN and is **not included** in this repository.

## License

MIT — see [LICENSE](LICENSE)
