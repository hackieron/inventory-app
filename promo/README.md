# The Patago film

- `STORYBOARD.md`: the story, times, taps, words and decisions.
- `film/`: the finished film for the web, `patago-wide.mp4` (1920x1080) and `patago-tall.mp4` (1080x1920), each with a poster picture of the same name.
- `src/`: the film, in Remotion 4.0.551, as the compositions `Landscape` and `Portrait`. `scenes.ts` has every time and word, `Film.tsx` the story and the camera of each shape, `Strip.tsx` the days, `parts.tsx` the phone, screens, room, finger and words, `motion.ts` the movement.
- `sound/make.mjs`: the music and the small sounds, all calculated in this one script. No samples and no downloads, so nothing needs a licence. `sound/check.mjs` measures it.
- `render.mjs`: makes both films.
- `public/`: what the capture made. `shots/` whole screens (1560x3376, 4 times a 390x844 phone), `pieces/dark` and `pieces/light` loose parts on nothing, `objects/still` and `objects/room` every 3D object on nothing, `objects/tent-turn` 144 pictures of one full turn, `objects/tent-rise` the tent on its way from its look in the room (000) to its look on its page (048).
- `src/shots.json`: for each screen, where its parts are, in phone points (times 4 for pixels). For each piece, `box` is the part inside its picture (the rest is room for its shadow) and `on` is where it was on the screen.

## Run it

You need Node 22, ffmpeg, and Playwright with its Chromium (installed globally or here). `npm ci`, then:

    npm run film                 # both films, their sound and posters, into film/
    npm run preview              # the same, small and quick, into out/
    npm run studio               # look through the film by hand
    npm run sound                # only the sound, into .work/patago.wav
    npm run measure -- film/patago-wide.mp4   # loudness, peaks, silence, taps on their frames

`npm run film -- --only=tall` makes one shape. `npm run film -- --frames=400-440` writes only those frames, as pictures in `out/`; add `--draft` for small ones. `-- --encode` only joins the frames of the last full render again. The frames are drawn in as many parts as the computer has processors and then joined.

To photograph the app again you also need PHP with SQLite, Composer, Playwright with Chromium, and `composer install` in `backend` and `npm ci` in `frontend`:

    npm run capture              # everything; add "-- --keep-web" to use the last web build
    npm run check                # draws the saved positions over every screen, in out/

The capture makes its own database in `.work/` and seeds it with fake people (`capture/seed.php`). It does not read or change `backend/.env` or your database. It sets the date for both the server and the browser, so the days of the loan really pass and every run gives the same dates. The app is not changed, but it is handed larger drawings of its own objects (`capture/objects.mjs`, from `design/objects`) so close-ups stay sharp.

## Good to know for the film

- A drag of 264 points is one full turn. In `tent-turn` that is 144 pictures; lay them on the `object` mark of `tent-stage` or `tent-stage-turned`, which are the page without its tent. The app itself has 24 steps.
- Where a thing stands in the room: the `thing-…` marks of `home-aparador`, the same square as `objects/room/<kind>.webp`. Draw them from the top of the room down.

Sora is under the SIL Open Font License (`public/fonts/LICENSE.txt`).
