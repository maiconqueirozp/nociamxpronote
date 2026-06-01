#!/usr/bin/env node
// scripts/generate-icons.js
// Run: node scripts/generate-icons.js
// Generates placeholder SVG icons for the PWA

const fs = require('fs')
const path = require('path')

const sizes = [72, 96, 128, 192, 512]
const iconsDir = path.join(__dirname, '../public/icons')

if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true })

const svgTemplate = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0a2a4a"/>
      <stop offset="100%" style="stop-color:#0e4a7a"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#bg)"/>
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="none" stroke="#2ed8ff" stroke-width="${size * 0.03}"/>
  <text x="50%" y="54%" font-family="Arial,sans-serif" font-size="${size * 0.5}" font-weight="bold" fill="#2ed8ff" text-anchor="middle" dominant-baseline="middle">✦</text>
</svg>`

sizes.forEach(size => {
  const svgPath = path.join(iconsDir, `icon-${size}.svg`)
  fs.writeFileSync(svgPath, svgTemplate(size))
  console.log(`Generated ${svgPath}`)
})

// Also write apple-touch-icon
fs.writeFileSync(path.join(iconsDir, 'apple-touch-icon.svg'), svgTemplate(180))
console.log('Generated apple-touch-icon.svg')
console.log('\n✅ Icons generated! For production, replace SVGs with proper PNGs.')
console.log('Tip: Use https://realfavicongenerator.net or https://maskable.app')
