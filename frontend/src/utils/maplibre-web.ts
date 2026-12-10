import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Served from public/ (copied by scripts/copy-maplibre-worker.js on install).
maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs');

export { maplibregl };
