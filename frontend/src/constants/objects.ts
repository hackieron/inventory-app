/**
 * The 3D objects an item can be shown as (made by design/objects).
 * still: on its own. sprite: standing in the room. spin: 24 turns in one sheet, 6 across and 4 down.
 */
export const OBJECTS = {
  backpack: {
    still: require('@/assets/objects/backpack.webp'),
    sprite: require('@/assets/objects/room/backpack.webp'),
    spin: require('@/assets/objects/spin/backpack.webp'),
  },
  books: {
    still: require('@/assets/objects/books.webp'),
    sprite: require('@/assets/objects/room/books.webp'),
    spin: require('@/assets/objects/spin/books.webp'),
  },
  bottle: {
    still: require('@/assets/objects/bottle.webp'),
    sprite: require('@/assets/objects/room/bottle.webp'),
    spin: require('@/assets/objects/spin/bottle.webp'),
  },
  box: {
    still: require('@/assets/objects/box.webp'),
    sprite: require('@/assets/objects/room/box.webp'),
    spin: require('@/assets/objects/spin/box.webp'),
  },
  camera: {
    still: require('@/assets/objects/camera.webp'),
    sprite: require('@/assets/objects/room/camera.webp'),
    spin: require('@/assets/objects/spin/camera.webp'),
  },
  controller: {
    still: require('@/assets/objects/controller.webp'),
    sprite: require('@/assets/objects/room/controller.webp'),
    spin: require('@/assets/objects/spin/controller.webp'),
  },
  drill: {
    still: require('@/assets/objects/drill.webp'),
    sprite: require('@/assets/objects/room/drill.webp'),
    spin: require('@/assets/objects/spin/drill.webp'),
  },
  guitar: {
    still: require('@/assets/objects/guitar.webp'),
    sprite: require('@/assets/objects/room/guitar.webp'),
    spin: require('@/assets/objects/spin/guitar.webp'),
  },
  headphones: {
    still: require('@/assets/objects/headphones.webp'),
    sprite: require('@/assets/objects/room/headphones.webp'),
    spin: require('@/assets/objects/spin/headphones.webp'),
  },
  key: {
    still: require('@/assets/objects/key.webp'),
    sprite: require('@/assets/objects/room/key.webp'),
    spin: require('@/assets/objects/spin/key.webp'),
  },
  laptop: {
    still: require('@/assets/objects/laptop.webp'),
    sprite: require('@/assets/objects/room/laptop.webp'),
    spin: require('@/assets/objects/spin/laptop.webp'),
  },
  mixer: {
    still: require('@/assets/objects/mixer.webp'),
    sprite: require('@/assets/objects/room/mixer.webp'),
    spin: require('@/assets/objects/spin/mixer.webp'),
  },
  phone: {
    still: require('@/assets/objects/phone.webp'),
    sprite: require('@/assets/objects/room/phone.webp'),
    spin: require('@/assets/objects/spin/phone.webp'),
  },
  projector: {
    still: require('@/assets/objects/projector.webp'),
    sprite: require('@/assets/objects/room/projector.webp'),
    spin: require('@/assets/objects/spin/projector.webp'),
  },
  tent: {
    still: require('@/assets/objects/tent.webp'),
    sprite: require('@/assets/objects/room/tent.webp'),
    spin: require('@/assets/objects/spin/tent.webp'),
  },
  toolbox: {
    still: require('@/assets/objects/toolbox.webp'),
    sprite: require('@/assets/objects/room/toolbox.webp'),
    spin: require('@/assets/objects/spin/toolbox.webp'),
  },
};

export type ObjectKind = keyof typeof OBJECTS;

export const SPIN = { across: 6, down: 4, turns: 24 };

export const ROOM_IMAGES = {
  dark: require('@/assets/objects/room.webp'),
  light: require('@/assets/objects/room-light.webp'),
};
