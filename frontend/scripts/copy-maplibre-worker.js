// Copies MapLibre's web worker into public/ so Expo web can serve it.
// Metro bundles maplibre-gl into one script, so the worker cannot be
// resolved relative to the module (import.meta.url) at runtime.
const fs = require('fs');
const path = require('path');

const source = require.resolve('maplibre-gl/dist/maplibre-gl-worker.mjs');
const targetDir = path.join(__dirname, '..', 'public');
fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, path.join(targetDir, 'maplibre-gl-worker.mjs'));
console.log('Copied maplibre-gl-worker.mjs to public/');
