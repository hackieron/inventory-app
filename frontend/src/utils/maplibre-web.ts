import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Served from public/ (copied by scripts/copy-maplibre-worker.js on install).
maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs');

/** The map's credit starts folded behind its "i" button instead of over the map. */
export function foldCredit(map: maplibregl.Map) {
  map.once('load', () => {
    const credit = map.getContainer().querySelector('.maplibregl-ctrl-attrib');
    credit?.classList.remove('maplibregl-compact-show');
    credit?.removeAttribute('open');
  });
}

export { maplibregl };
