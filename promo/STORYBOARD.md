# Patago: the film

50 seconds, 30 frames a second, 1920x1080 and 1080x1920. No voice: the words are on screen. `src/scenes.ts` holds the same scenes, times, taps and words as data.

**The story.** Mara put her tent away so well that she cannot find it. Patago shows it in the bodega. Leo asks to borrow it for the weekend, Mara says yes, the days go by, and on Monday it is back where it was.

**The name.** "Patago" is what you say when you hand someone a thing to keep, and *tago* is to hide or put away. So the film opens with *tinago*, comes home to the *taguan* (the hiding place, and nearly the children's game), and ends on *itago*.

| # | Time | Screen (`shots.json`) | Tapped | Into the next | Words |
|---|---|---|---|---|---|
| 1 | 0:00 to 0:04.5 | `room-empty`, then the things of `objects/room` drop in one by one; the tent last, behind the box | nothing | The room shrinks onto the phone and becomes the room of the Items screen, same picture and same place | **Tinago mo para ’di mawala.** |
| 2 | 0:04.5 to 0:09.5 | `home-aparador`, then `home-kwarto` | Kwarto label (`label-kwarto`), 2.4 s in | The camera slides from the shelves to the desk, finds nothing, and moves on to the Bodega label | **Wala sa aparador. Wala rin sa kwarto.** |
| 3 | 0:09.5 to 0:13.5 | `home-kwarto`, then `home-bodega` | Bodega label (`label-bodega`), 0.6 s; the tent (`thing-tent`), 3.6 s | The tent hops, as in the app; tapped, it grows out of the room into the tent of the next screen | **Ayun, nasa bodega lang pala!** |
| 4 | 0:13.5 to 0:19 | `tent-stage` with `tent-turn` over it, a full turn; the finger drags sideways | drag across `object` | The tent stops at its first angle and shrinks into the small tent on Leo's phone | **Buo pa naman.** |
| 5 | 0:19 to 0:24.5 | `leo-ask`, then `home-asked` on Mara's phone | Send request (`send`), 2.4 s; Borrowing tab (`tab-borrowing`), 5.1 s | Send makes the lime "1" pop on Mara's tab bar; the tab is tapped | **Hihiramin daw ni Leo.** |
| 6 | 0:24.5 to 0:29.5 | `borrow-asked`, then `borrow-lent-toast` | Lend it (`lend`), 2.6 s | The dashed bar fills with lime; the camera moves up to the strip | **Sige, basta ibalik mo, ha?** |
| 7 | 0:29.5 to 0:35.5 | strip: `borrow-fri`, `-sat`, `-sun`, `-mon` | the bar (`bar`), 5.6 s | Each day the dates and the bar slide one column left under a "today" that stays still; the bar becomes the three blocks of the loan card | **Sa Lunes pa ang balik.** |
| 8 | 0:35.5 to 0:41 | `loan-mon`, then `tent-returned-toast` | Mark as returned (`returned`), 2.2 s | The third block is full; the note drops in; the tent flies out of the page, back toward the room | **Uy, binalik nga!** |
| 9 | 0:41 to 0:45.5 | `home-away`, then `home-back` | nothing | The faint tent turns solid as it lands; the camera pulls back until the room is small and folds into the box of the icon | **Balik sa taguan.** |
| 10 | 0:45.5 to 0:50 | `icon.webp` and the name | nothing | Holds for the last 2 seconds | **Patago** / **Itago mo lang. Mahahanap mo agad.** |

4.5 + 5 + 4 + 5.5 + 5.5 + 5 + 6 + 5.5 + 4.5 + 4.5 = **50 seconds**.

## Decisions

- **Dark all the way, no switch.** Lime is the app's colour, and only dark shows it as itself: in words, in the loan bar, in the "today" of the strip. In light mode those turn olive and charcoal so they can be read, and the film would lose its one colour. A switch would also look like a new scene in a story about one small thing. Light is captured for the loose pieces only, for the portfolio.
- **A tent.** It is easy to know at small size, looks different from every side when turned, sits well with lime, and is lent for a weekend, which gives the return a day people can feel.
- **Wide film: phones on a clean charcoal stage**, words on the left. On a wide window the app is only a phone-width column with empty sides. In scene 5 Leo's phone stands beside Mara's, so the request visibly goes from one to the other. In scenes 1 and 7 the room and the strip leave the phone and fill the stage as loose pieces.
- **Tall film: one phone**, words above it. In scene 5 Leo's phone slides out and Mara's slides in. The camera may go closer than in the wide film: close-ups stay sharp up to 4 times the phone's own size.
- **The app speaks English, the film speaks Tagalog.** The film shows the app as it is. The names of the things and places are Mara's own, so they are Tagalog where people use Tagalog.
- **The phone's clock and home line are not in the pictures.** The app leaves room for them (47 points at the top, 22 at the bottom); the film draws them. It is 10:00 on Friday 15 January 2027 at the start and 10:10 on Monday 18 January at the end.
