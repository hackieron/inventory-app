import type { ObjectKind } from '@/constants/objects';

/** Words that name each object, in Filipino and English. Whole words only; a plural "s" is allowed. */
const WORDS: [ObjectKind, string][] = [
  ['camera', 'camera|kamera|dslr|mirrorless|camcorder|gopro|lens|webcam'],
  ['laptop', 'laptop|macbook|chromebook|computer|kompyuter|monitor|pc'],
  ['drill', 'drill|barena|grinder|sander|jigsaw'],
  ['toolbox', 'toolbox|tool box|tool|toolkit|kasangkapan|martilyo|hammer|wrench|liyabe|lyabe|screwdriver|disturnilyador|distornilyador|pliers|plais|saw|lagari|ladder|hagdan'],
  ['tent', 'tent|tolda|trapal|tarp|hammock|duyan|sleeping bag'],
  ['backpack', 'backpack|bagpack|bag|rucksack|knapsack|luggage|suitcase|maleta|duffel'],
  ['books', 'book|libro|aklat|novel|nobela|textbook|notebook|kuwaderno|manga|comic|komiks|guide|dictionary|diksyunaryo|magazine'],
  ['mixer', 'mixer|panghalo|blender|oven|toaster|rice cooker|kaldero|kawali|kaserola|pan|pot|kalan|stove|air fryer|microwave|takure|kettle'],
  ['projector', 'projector|proyektor'],
  ['headphones', 'headphone|headset|earphone|earbud|airpod|speaker|ispiker'],
  ['controller', 'controller|gamepad|joystick|playstation|ps4|ps5|xbox|nintendo|console'],
  ['guitar', 'guitar|gitara|ukulele|ukelele|violin|biyolin|bass'],
  ['bottle', 'bottle|bote|tumbler|flask|aquaflask|hydroflask|thermos|termos|jug'],
  ['key', 'key|susi|padlock|kandado'],
  ['phone', 'phone|cellphone|smartphone|iphone|selpon|telepono|tablet|ipad'],
];

const MATCHERS = WORDS.map(([kind, words]) => [kind, new RegExp(`(?<![a-zñ\\d])(?:${words})s?(?![a-zñ\\d])`, 'gi')] as const);

/** Kinds of thing, for when the name says nothing. */
const CATEGORIES: [ObjectKind, RegExp][] = [
  ['camera', /photo|larawan/i],
  ['laptop', /electronic|elektroni|gadget|office|opisina/i],
  ['toolbox', /tool|hardware|repair|kasangkapan/i],
  ['tent', /outdoor|camp|hik|sport|palakasan/i],
  ['backpack', /travel|biyahe|bag|clothes|damit/i],
  ['books', /book|libro|aklat|school|paaralan|stationery/i],
  ['mixer', /kitchen|kusina|cook|luto|appliance/i],
  ['guitar', /music|musika|instrument/i],
  ['controller', /game|gaming|laro|toy|laruan/i],
  ['headphones', /audio|sound|tunog/i],
];

/** "Bag for camera" and "bag ng camera" are bags; "camera bag" is one too: the last match before a joining word. */
const JOINS = /\s(?:ng|nang|para|for|of|with|to|from|na|sa|and|at)\s|[(,;:]/i;

function find(text: string) {
  let best: { kind: ObjectKind; word: string; end: number } | null = null;
  for (const [kind, matcher] of MATCHERS) {
    for (const match of text.matchAll(matcher)) {
      const end = match.index + match[0].length;
      if (!best || end > best.end || (end === best.end && match[0].length > best.word.length)) best = { kind, word: match[0], end };
    }
  }
  return best;
}

type Named = { name?: string | null; category?: { name: string } | null } | null | undefined;

function match(item: Named) {
  const name = item?.name ?? '';
  return find(name.split(JOINS)[0]) ?? find(name);
}

/** Which 3D object stands for an item: its name first, then its category, else the box. */
export function objectFor(item: Named): ObjectKind {
  const category = item?.category?.name ?? '';
  return match(item)?.kind ?? find(category)?.kind ?? CATEGORIES.find(([, words]) => words.test(category))?.[0] ?? 'box';
}

/** The plain word for an item in a sentence, "tent" for "Two-person tent", or null when its name has none. */
export function nounFor(item: Named): string | null {
  const word = match(item)?.word;
  if (!word) return null;
  return /^[A-Z][a-z]+$/.test(word) ? word.toLowerCase() : word;
}
