import type { Item } from '@/types/item';

type Location = NonNullable<Item['location']>;

export interface Place {
  key: string;
  name: string;
  /** Null for the things without a place. */
  location: Location | null;
  items: Item[];
}

/** The three spots of a room, as in ROOM.zones. */
const SHELVES = 0;
const DESK = 1;
const BENCH = 2;
export const SPOTS = 3;

const SPOT_WORDS: [number, RegExp][] = [
  [BENCH, /garage|garahe|workbench|workshop|talyer|bodega|storage|tool|basement|shed|car|kotse/i],
  [DESK, /desk|table|mesa|office|opisina|studio|study|bedroom|kwarto|room|sala/i],
  [SHELVES, /closet|shelf|shelves|estante|aparador|cabinet|kabinet|rack|drawer|kitchen|kusina|hall/i],
];

/** A place's name; one that was only pinned on the map goes by its address. */
export function placeName(location?: Location | null): string {
  if (!location) return 'No place yet';
  return location.name?.trim() || location.address?.split(',')[0].trim() || 'Pinned place';
}

/** Items by where they are kept, fullest first; things without a place come last. */
export function groupByPlace(items: Item[]): Place[] {
  const places = new Map<string, Place>();
  for (const item of items) {
    const location = item.location ?? null;
    const name = placeName(location);
    const named = !!(location?.name?.trim() || location?.address?.trim());
    const key = !location ? 'none' : named ? name.toLowerCase() : `id-${location.id}`;
    const place = places.get(key) ?? { key, name, location, items: [] };
    place.items.push(item);
    places.set(key, place);
  }
  return [...places.values()].sort((a, b) =>
    Number(a.key === 'none') - Number(b.key === 'none') || b.items.length - a.items.length || a.name.localeCompare(b.name));
}

/** Three places to a room, each put where its name fits best (a garage at the workbench). Empty spots are null. */
export function arrangeRooms(places: Place[]): (Place | null)[][] {
  const rooms: (Place | null)[][] = [];
  for (let start = 0; start < Math.max(places.length, 1); start += SPOTS) {
    const room: (Place | null)[] = [null, null, null];
    const rest: Place[] = [];
    for (const place of places.slice(start, start + SPOTS)) {
      const spot = SPOT_WORDS.find(([, words]) => words.test(place.name))?.[0];
      if (spot !== undefined && !room[spot]) room[spot] = place;
      else rest.push(place);
    }
    for (const place of rest) room[room.indexOf(null)] = place;
    rooms.push(room);
  }
  return rooms;
}
