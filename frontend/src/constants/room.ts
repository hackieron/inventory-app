/**
 * Where a sprite from assets/objects/room lands on assets/objects/room.webp.
 * x and y are the point an object stands on, as a share of the room's width and height; k is its size.
 * A sprite is `sprite * k` of the room's width, square, and stands on (ax, ay) of its own box.
 * Made by design/objects (slots.json, after the crop): 0 shelves, 1 desk, 2 workbench.
 */
export const ROOM = {
  aspect: 1.338,
  sprite: 0.3648,
  ax: 0.5,
  ay: 0.7365,
  zones: [
    [{ x: 0.4399, y: 0.1613, k: 0.5 }, { x: 0.5326, y: 0.2112, k: 0.5 }, { x: 0.6214, y: 0.2588, k: 0.5 }, { x: 0.4366, y: 0.2612, k: 0.38 }, { x: 0.5294, y: 0.3111, k: 0.38 }, { x: 0.6181, y: 0.3587, k: 0.38 }],
    [{ x: 0.7372, y: 0.5065, k: 0.6 }, { x: 0.8098, y: 0.5454, k: 0.6 }, { x: 0.8824, y: 0.5844, k: 0.6 }, { x: 0.7054, y: 0.715, k: 0.66 }, { x: 0.7729, y: 0.769, k: 0.66 }],
    [{ x: 0.2345, y: 0.452, k: 0.56 }, { x: 0.1785, y: 0.4969, k: 0.56 }, { x: 0.1224, y: 0.5419, k: 0.56 }, { x: 0.2925, y: 0.6304, k: 0.66 }, { x: 0.2265, y: 0.6833, k: 0.66 }],
  ],
} as const;
