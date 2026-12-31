# The Patago film

- `STORYBOARD.md`: the story, times, taps, words and decisions.
- `src/`: Remotion 4.0.551, compositions `Landscape` (1920x1080) and `Portrait` (1080x1920). Both still show `Placeholder.tsx`: the real screens at the right times, without camera or motion.
- `public/`: what the capture made. `shots/` whole screens (1560x3376, 4 times a 390x844 phone), `pieces/dark` and `pieces/light` loose parts on nothing, `objects/still` and `objects/room` every 3D object on nothing, `objects/tent-turn` 48 pictures of one full turn.
- `src/shots.json`: for each screen, where its parts are, in phone points (times 4 for pixels). For each piece, `box` is the part inside its picture (the rest is room for its shadow) and `on` is where it was on the screen.

## Run it

`npm ci`, then `npm run studio`.

To photograph the app again you also need PHP with SQLite, Composer, Playwright with Chromium, and `composer install` in `backend` and `npm ci` in `frontend`:

    npm run capture              # everything; add "-- --keep-web" to use the last web build
    npm run check                # draws the saved positions over every screen, in out/
    npm run preview              # a picture of every scene in both shapes, in out/

The capture makes its own database in `.work/` and seeds it with fake people (`capture/seed.php`). It does not read or change `backend/.env` or your database. It sets the date for both the server and the browser, so the days of the loan really pass and every run gives the same dates. The app is not changed, but it is handed larger drawings of its own objects (`capture/objects.mjs`, from `design/objects`) so close-ups stay sharp.

## Good to know for the film

- A drag of 264 points is one full turn. In `tent-turn` that is 48 pictures; lay them on the `object` mark of `tent-stage` or `tent-stage-turned`, which are the page without its tent. The app itself has 24 steps.
- Where a thing stands in the room: the `thing-…` marks of `home-aparador`, the same square as `objects/room/<kind>.webp`. Draw them from the top of the room down.

Sora is under the SIL Open Font License (`public/fonts/LICENSE.txt`).
