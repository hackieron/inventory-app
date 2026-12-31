import type { Place } from './places';

/** OpenFreeMap's tiles: free, no key. */
export const MAP_STYLES = {
  dark: 'https://tiles.openfreemap.org/styles/dark',
  light: 'https://tiles.openfreemap.org/styles/positron',
};

/** Longitude then latitude, as MapLibre wants it. Manila when there is nothing to show. */
export type LngLat = [number, number];
export const HOME: LngLat = [120.9842, 14.5995];

export function pointOf(place: Place): LngLat | null {
  const { latitude, longitude } = place.location ?? {};
  return latitude == null || longitude == null ? null : [Number(longitude), Number(latitude)];
}

/** West, south, east, north around the points, with some air. */
export function boundsOf(points: LngLat[]): [number, number, number, number] {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const air = 0.01;
  return [Math.min(...xs) - air, Math.min(...ys) - air, Math.max(...xs) + air, Math.max(...ys) + air];
}
