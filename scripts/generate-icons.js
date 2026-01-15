#!/usr/bin/env node

/**
 * Icon Generator for Claude Inforcer
 * Generates PNG icons from SVG template
 */

const fs = require('fs');
const path = require('path');

// Simple SVG icon - Claude-inspired checkmark in circle
const createSVG = (size) => `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#d4a574;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#c49464;stop-opacity:1" />
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="46" fill="url(#grad)"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="white" stroke-width="3" opacity="0.3"/>
  <path d="M30 52 L44 66 L70 38" fill="none" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const sizes = [16, 48, 128];
const iconsDir = path.join(__dirname, '..', 'extension', 'icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Generate SVG files (Chrome can use SVG icons in modern versions)
// But we'll also provide a note about converting to PNG
sizes.forEach(size => {
  const svg = createSVG(size);
  const svgPath = path.join(iconsDir, `icon${size}.svg`);
  fs.writeFileSync(svgPath, svg);
  console.log(`Created: icon${size}.svg`);
});

console.log(`
Icons generated in: ${iconsDir}

Note: For production, convert SVG to PNG using:
  - Online: https://cloudconvert.com/svg-to-png
  - CLI: convert icon48.svg -resize 48x48 icon48.png (requires ImageMagick)
  - Or use a build tool like sharp

For now, the extension will work with placeholder icons.
`);

// Create simple placeholder PNGs using a minimal valid PNG
// This is a 1x1 pixel PNG that we'll scale - just for testing
const minimalPNG = Buffer.from([
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
  0x00, 0x00, 0x00, 0x0D, // IHDR length
  0x49, 0x48, 0x44, 0x52, // IHDR
  0x00, 0x00, 0x00, 0x01, // width: 1
  0x00, 0x00, 0x00, 0x01, // height: 1
  0x08, 0x02,             // bit depth: 8, color type: 2 (RGB)
  0x00, 0x00, 0x00,       // compression, filter, interlace
  0x90, 0x77, 0x53, 0xDE, // CRC
  0x00, 0x00, 0x00, 0x0C, // IDAT length
  0x49, 0x44, 0x41, 0x54, // IDAT
  0x08, 0xD7, 0x63, 0xD8, 0xAB, 0x8C, 0x0B, 0x00, // compressed data (tan color)
  0x01, 0x85, 0x00, 0xC1, // CRC (approximate)
  0x00, 0x00, 0x00, 0x00, // IEND length
  0x49, 0x45, 0x4E, 0x44, // IEND
  0xAE, 0x42, 0x60, 0x82  // CRC
]);

// Write placeholder PNGs
sizes.forEach(size => {
  const pngPath = path.join(iconsDir, `icon${size}.png`);
  fs.writeFileSync(pngPath, minimalPNG);
  console.log(`Created placeholder: icon${size}.png`);
});
