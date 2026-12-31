# Patago design sources

- `drafts/`: the chosen direction, "C. Rooms" (`rooms.png` is the picture of it). Its layout stands; its graphite and amber do not. The owner
  replaced them with electric lime `#C6FF00` on deep charcoal `#121212`, plus a light mode (`frontend/src/constants/theme.ts`).
- `objects/`: the 3D objects and the room, modelled in three.js (`obj.js`) and rendered with Playwright (`page.js`, `render.js`).
  Copy the folder somewhere outside the repo, `npm i three esbuild`, then
  `npx esbuild page.js --bundle --outfile=bundle.js && node render.js`. The app's copies are in `frontend/assets/objects/`:
  `<kind>.webp` (still), `room/<kind>.webp` (sprite for the room), `spin/<kind>.webp` (24 turns, 6 across, 4 down), `room.webp` and `room-light.webp`
  (`out/home*.png` cropped to 1156x864 from 60, 36, so `constants/room.ts` still fits).
- `demo-seed.php`: fake people and items for a fresh local database.
  `php artisan migrate:fresh && php artisan tinker --execute="require '<path>/demo-seed.php';"` prints a token for Mara
  (every account's password is `password`). It is for local use only.

The film about the app, its captured screens and loose pieces are in `../promo/`.
