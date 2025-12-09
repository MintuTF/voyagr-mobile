const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');

// Voyagr brand colors
const PRIMARY_COLOR = '#58A6C1';
const WHITE = '#FFFFFF';

// Create SVG for the app icon with a stylized "V" compass
function createIconSvg(size, padding = 0) {
  const actualSize = size - padding * 2;
  const centerX = size / 2;
  const centerY = size / 2;

  // Stylized "V" that resembles a compass/direction arrow
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#67B7CC;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#58A6C1;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size * 0.2}"/>
      <g transform="translate(${centerX}, ${centerY})">
        <!-- Stylized V / Compass Arrow -->
        <path
          d="M 0 ${-actualSize * 0.32}
             L ${actualSize * 0.22} ${actualSize * 0.28}
             L 0 ${actualSize * 0.16}
             L ${-actualSize * 0.22} ${actualSize * 0.28}
             Z"
          fill="${WHITE}"
        />
        <!-- Small dot at bottom of V -->
        <circle cx="0" cy="${actualSize * 0.08}" r="${actualSize * 0.04}" fill="${WHITE}" opacity="0.7"/>
      </g>
    </svg>
  `;
}

// Create SVG for adaptive icon (no rounded corners, Android adds them)
function createAdaptiveIconSvg(size) {
  const centerX = size / 2;
  const centerY = size / 2;
  const iconSize = size * 0.5; // Leave room for Android safe zone

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="${PRIMARY_COLOR}"/>
      <g transform="translate(${centerX}, ${centerY})">
        <path
          d="M 0 ${-iconSize * 0.32}
             L ${iconSize * 0.22} ${iconSize * 0.28}
             L 0 ${iconSize * 0.16}
             L ${-iconSize * 0.22} ${iconSize * 0.28}
             Z"
          fill="${WHITE}"
        />
        <circle cx="0" cy="${iconSize * 0.08}" r="${iconSize * 0.04}" fill="${WHITE}" opacity="0.7"/>
      </g>
    </svg>
  `;
}

// Create splash icon (just the logo, transparent background)
function createSplashIconSvg(size) {
  const centerX = size / 2;
  const centerY = size / 2;
  const iconSize = size * 0.8;

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(${centerX}, ${centerY})">
        <path
          d="M 0 ${-iconSize * 0.32}
             L ${iconSize * 0.22} ${iconSize * 0.28}
             L 0 ${iconSize * 0.16}
             L ${-iconSize * 0.22} ${iconSize * 0.28}
             Z"
          fill="${WHITE}"
        />
        <circle cx="0" cy="${iconSize * 0.08}" r="${iconSize * 0.04}" fill="${WHITE}" opacity="0.7"/>
      </g>
    </svg>
  `;
}

async function generateIcon(svg, outputPath, size) {
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toFile(outputPath);
  console.log(`Generated: ${path.basename(outputPath)} (${size}x${size})`);
}

async function main() {
  // Ensure assets directory exists
  if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
  }

  // Generate main app icon (1024x1024)
  await generateIcon(
    createIconSvg(1024),
    path.join(ASSETS_DIR, 'icon.png'),
    1024
  );

  // Generate adaptive icon foreground (1024x1024)
  await generateIcon(
    createAdaptiveIconSvg(1024),
    path.join(ASSETS_DIR, 'adaptive-icon.png'),
    1024
  );

  // Generate splash icon (200x200)
  await generateIcon(
    createSplashIconSvg(200),
    path.join(ASSETS_DIR, 'splash-icon.png'),
    200
  );

  // Generate favicon (48x48)
  await generateIcon(
    createIconSvg(48),
    path.join(ASSETS_DIR, 'favicon.png'),
    48
  );

  console.log('\nAll icons generated successfully!');
}

main().catch(console.error);
