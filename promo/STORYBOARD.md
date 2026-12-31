# Patago: the film

53 seconds, 30 frames a second, 1920x1080 and 1080x1920. No voice: the words are on screen. `src/scenes.ts` holds the same scenes, times, taps and words as data; the film and its sound both read it.

**The story.** Mara put her tent away so well that she cannot find it. Patago shows it in the bodega. Leo asks to borrow it for the weekend, Mara says yes, the days go by, and on Monday it is back where it was.

**The name.** "Patago" is what you say when you hand someone a thing to keep, and *tago* is to hide or put away. So the film opens with *tinago*, comes home to the *taguan* (the hiding place, and nearly the children's game), and ends on *itago*.

Times are from the start of the film. The music is 120 beats a minute: scenes start on a bar (every 2 s), and taps and landings fall on a beat or a part of one.

| # | Time | Screen (`shots.json`) | Tapped | Into the next | Words |
|---|---|---|---|---|---|
| 1 | 0:00 to 0:04 | `room-empty`, then the things of `objects/room` drop in, each on its note; the tent last, at 3 s | nothing | The room shrinks onto the phone and becomes the room of the Items screen, same picture and same place; the screen and the phone come in around it | **Tinago mo para ’di mawala.** |
| 2 | 0:04 to 0:10 | `home-aparador`, then `home-kwarto` | Kwarto label, 7.0 s | The camera goes from the shelves to the desk, finds nothing, and moves on to the Bodega label | **Wala sa aparador.** then **Wala rin sa kwarto.** |
| 3 | 0:10 to 0:14 | `home-kwarto`, then `home-bodega` | Bodega label, 10.5 s; the tent, 13.5 s | The tent hops, as in the app; tapped, it lifts out of the room and turns towards us (`tent-rise`) while its page opens behind it | **Ayun, nasa bodega lang pala!** |
| 4 | 0:14 to 0:20 | `tent-stage` with `tent-turn` over it, one full turn | drag across the tent, 15.25 to 18.25 s | The tent stops at its first angle, leaves Mara's phone and lands as the small tent on Leo's | **Buo pa naman.** |
| 5 | 0:20 to 0:26 | `leo-ask`, `leo-asked`, `home-asked` | Send request, 22.5 s; Borrowing tab, 25.5 s | The Send button draws together into a lime dot, flies to Mara's phone and lands as the "1"; tapped, the "1" opens into the request card | **Hihiramin daw ni Leo.** |
| 6 | 0:26 to 0:32 | `borrow-asked`, then `borrow-fri` with `toast-lent` | Lend it, 29.0 s | The dashed bar fills with lime; the phone clears away and the strip stays, and grows | **Sige, basta ibalik mo, ha?** |
| 7 | 0:32 to 0:38 | strip: `strip-fri`, `-sat`, `-sun`, `-mon` | the bar, 37.0 s | At 33, 34 and 35 s the dates and the bar slide one column left under a "today" that stays still; the card becomes the loan card and its bar splits into the three blocks, then the phone comes back around it | **Sa Lunes pa ang balik.** |
| 8 | 0:38 to 0:44 | `loan-mon`, then `tent-returned` with `toast-returned` | Mark as returned, 40.5 s | The note drops in; the page folds away and the tent flies back towards the room | **Uy, binalik nga!** |
| 9 | 0:44 to 0:47 | `home-away`'s faint tent, then `home-back` | nothing | The faint tent turns solid as it lands, at 44.5 s; the phone clears away, the room gets small and drops into the box of the icon | **Balik sa taguan.** |
| 10 | 0:47 to 0:53 | `icon.webp` and the name | nothing | The box takes the room at 48 s and the name comes up; all is still for the last 3 seconds | **Patago** / **Itago mo lang. Mahahanap mo agad.** |

4 + 6 + 4 + 6 + 6 + 6 + 6 + 6 + 3 + 6 = **53 seconds**.

## Decisions

- **Dark all the way, no switch.** Lime is the app's colour, and only dark shows it as itself: in words, in the loan bar, in the "today" of the strip. In light mode those turn olive and charcoal so they can be read, and the film would lose its one colour. A switch would also look like a new scene in a story about one small thing. Light is captured for the loose pieces only, for the portfolio.
- **A tent.** It is easy to know at small size, looks different from every side when turned, sits well with lime, and is lent for a weekend, which gives the return a day people can feel.
- **Wide film: phones on a clean charcoal stage**, words on the left. On a wide window the app is only a phone-width column with empty sides. In scene 5 Leo's phone stands to the right of Mara's, so the request visibly goes from one to the other, and the camera can move in on Mara's without crossing the words. In scenes 1 and 7 the room and the strip leave the phone and fill the stage as loose pieces.
- **Tall film: one phone**, words above it. In scene 5 the camera goes across to Leo's phone and back. Words stay between 250 and 500 pixels from the top and every tap between 580 and 1540, clear of what phone video apps draw over a film. The phone thins out just under the words when the camera is close. The camera may go closer than in the wide film: close-ups stay sharp up to 4 times the phone's own size.
- **The app speaks English, the film speaks Tagalog.** The film shows the app as it is. The names of the things and places are Mara's own, so they are Tagalog where people use Tagalog.
- **The phone's clock and home line are not in the pictures.** The app leaves room for them (47 points at the top, 22 at the bottom); the film draws them. It is 10:00 on Friday 15 January 2027 at the start and 10:10 on Monday 18 January at the end.

### Changed while building the film

- **53 seconds instead of 50.** Every scene now lasts whole bars of the music, so scene changes land on the beat, and the turn of the tent and the end have a little more time.
- **The tent really turns between the room and its page.** The two pictures of it are seen from different sides, so a swap would show. `capture/objects.mjs` draws the 48 steps between them, and the full turn has 144 pictures instead of 48, so it is smooth at 30 frames a second.
- **The "1" opens into the request** instead of the tab opening a page: it is the same thing, and the eye follows it.
- **The room is built from its own pieces** in the Items screens (empty room, things, labels), so that things can drop, hop and leave. They stand where `shots.json` says, so it is the same picture as the app's.
- **No move of the camera while something is being read**, apart from a slow drift in the first scene.
