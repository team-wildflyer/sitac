#!/bin/bash
# Generate PNGs from SVGs at multiple sizes
# Requires ImageMagick (convert) or rsvg-convert

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
SVG_DIR="$ROOT_DIR/svg"
PNG_DIR="$ROOT_DIR/png"

SIZES="24 48 64 128 256"

echo "Generating PNGs from SVGs..."
echo "Source: $SVG_DIR"
echo "Output: $PNG_DIR"

count=0
for svg in $(find "$SVG_DIR" -name "*.svg" | sort); do
    category=$(basename "$(dirname "$svg")")
    filename=$(basename "$svg" .svg)

    for size in $SIZES; do
        outdir="$PNG_DIR/${size}/${category}"
        mkdir -p "$outdir"
        outfile="$outdir/${filename}.png"

        if command -v rsvg-convert &> /dev/null; then
            rsvg-convert -w "$size" -h "$size" "$svg" -o "$outfile"
        elif command -v convert &> /dev/null; then
            convert -background none -density 300 -resize "${size}x${size}" "$svg" "$outfile"
        else
            echo "ERROR: No SVG converter found. Install librsvg2-bin or imagemagick."
            exit 1
        fi
    done
    count=$((count + 1))
done

total=$((count * $(echo $SIZES | wc -w)))
echo "Done! Generated $total PNGs ($count symbols × $(echo $SIZES | wc -w) sizes)"
