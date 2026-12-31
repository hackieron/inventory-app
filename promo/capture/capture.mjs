// Walks through the running app the way the story goes and photographs every step.
//   node capture/capture.mjs            builds the web app, then captures everything
//   node capture/capture.mjs --keep-web uses the web build of the last run
// Writes public/shots (whole screens), public/pieces (loose parts, transparent), public/objects and src/shots.json.
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BIG, HERO, TURNS, drawObjects } from './objects.mjs';
import { API, APP, buildWeb, setServerClock, startServers } from './servers.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const PROMO = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(PROMO, 'public');

const PHONE = { width: 390, height: 844 };
/** Pictures are this many times the phone's own size: 1560x3376. */
const SCALE = 4;
/** Kept free by the app itself for the phone's clock and its home line, which the film draws. */
const INSETS = { top: 47, bottom: 22 };
/** Lent on a Friday, due on the Monday. */
const DAYS = { fri: '2027-01-15', sat: '2027-01-16', sun: '2027-01-17', mon: '2027-01-18' };
const DUE = DAYS.mon;
const PAD = 26;

const shots = {};
const pieces = {};
const problems = [];

async function signIn(email) {
  const response = await fetch(`${API}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email, password: 'password' }) });
  if (!response.ok) throw new Error(`Sign in failed: ${response.status}`);
  return (await response.json()).token;
}

/** A phone in someone's hand. */
async function openPhone(browser, token, theme) {
  const context = await browser.newContext({ viewport: PHONE, deviceScaleFactor: SCALE, colorScheme: theme, reducedMotion: 'reduce', timezoneId: 'Asia/Manila', locale: 'en-PH', hasTouch: false });
  await context.addInitScript(([value, mode]) => { localStorage.setItem('auth_token', value); localStorage.setItem('appearance', mode); }, [token, theme]);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  // The same pictures, larger (objects.mjs).
  await page.route(/assets\/objects\/.*\.webp/, (route) => {
    const [, folder, name] = route.request().url().match(/objects\/(?:(room|spin)\/)?([a-z-]+)\.[0-9a-f]+\.webp/);
    if (folder === 'spin' && name !== HERO) return route.continue();
    return route.fulfill({ path: join(BIG, folder ?? (name.startsWith('room') ? '' : 'still'), `${name}.webp`) });
  });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: INSETS.top, topMax: INSETS.top, bottom: INSETS.bottom, bottomMax: INSETS.bottom } });
  await page.clock.install({ time: `${DAYS.fri}T10:00:00+08:00` });

  const phone = {
    page,
    async setDay(day, time = '10:00') { await page.clock.setSystemTime(`${DAYS[day]}T${time}:00+08:00`); },
    async open(path) { await page.goto(`${APP}${path}`); await phone.settle(); },
    /** Nothing is loading, every picture is drawn and the fonts are in. */
    async settle() {
      await page.waitForLoadState('networkidle');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)));
      });
      await page.waitForTimeout(250);
    },
    button: (name, exact = true) => page.getByRole('button', { name, exact }).filter({ visible: true }),
    tab: (name) => page.getByRole('tab', { name }).filter({ visible: true }),
    /** One of the things standing in the room. */
    standing: (kind) => page.locator(`img[src*="objects/room/${kind}."]`).filter({ visible: true }).locator('xpath=../..'),
    text: (value, exact = true) => page.getByText(value, { exact }).filter({ visible: true }),
  };
  return phone;
}

const round = (box) => Object.fromEntries(Object.entries(box).map(([key, value]) => [key, Math.round(value * 100) / 100]));

async function place(locator) {
  const box = await locator.first().boundingBox();
  if (!box) throw new Error(`Not on the screen: ${locator}`);
  return round(box);
}

/** The whole screen, and where the parts named in `marks` are, in the phone's own points. */
async function shoot(phone, name, marks = {}) {
  await phone.settle();
  const png = await phone.page.screenshot();
  await sharp(png).webp({ quality: 88 }).toFile(join(PUBLIC, 'shots', `${name}.webp`));
  shots[name] = { file: `shots/${name}.webp`, marks: {} };
  for (const [key, locator] of Object.entries(marks)) shots[name].marks[key] = await place(locator);
}

/** One part on its own with nothing behind it. `without` is left out of it. */
async function lift(phone, theme, name, locator, { pad = PAD, without = [], scroll = false } = {}) {
  await phone.settle();
  const { page } = phone;
  const part = locator.first();
  // A row under the tab bar is scrolled up for its picture, to the middle so nothing cuts its edges.
  if (scroll) await part.evaluate((node) => node.scrollIntoView({ block: 'center' }));
  const box = await place(part);
  await part.evaluate((node) => node.setAttribute('data-lift', ''));
  for (const other of without) await other.evaluateAll((nodes) => nodes.forEach((node) => node.setAttribute('data-drop', '')));
  const style = await page.addStyleTag({ content: `
    html, body { background: transparent !important; }
    body * { visibility: hidden !important; }
    [data-lift], [data-lift] * { visibility: visible !important; }
    [data-lift] [data-drop], [data-lift] [data-drop] * { visibility: hidden !important; }` });
  const left = Math.max(0, Math.floor(box.x - pad));
  const top = Math.max(0, Math.floor(box.y - pad));
  const clip = { x: left, y: top, width: Math.min(PHONE.width, Math.ceil(box.x + box.width + pad)) - left, height: Math.min(PHONE.height, Math.ceil(box.y + box.height + pad)) - top };
  const png = await page.screenshot({ clip, omitBackground: true });
  await style.evaluate((node) => node.remove());
  await page.evaluate(() => document.querySelectorAll('[data-lift],[data-drop]').forEach((node) => { node.removeAttribute('data-lift'); node.removeAttribute('data-drop'); }));
  if (scroll) await part.evaluate((node) => { for (let up = node.parentElement; up; up = up.parentElement) up.scrollTop = 0; });
  await sharp(png).webp({ quality: 90, alphaQuality: 95 }).toFile(join(PUBLIC, 'pieces', theme, `${name}.webp`));
  // `box` is the part inside the picture; the rest is room for its shadow.
  (pieces[name] ??= { width: clip.width, height: clip.height, box: round({ x: box.x - left, y: box.y - top, width: box.width, height: box.height }), on: round(box), files: {} }).files[theme] = `pieces/${theme}/${name}.webp`;
}

const LABELS = { aparador: 'Aparador', kwarto: 'Kwarto', bodega: 'Bodega' };
const KINDS = ['camera', 'headphones', 'bottle', 'books', 'controller', 'laptop', 'projector', 'guitar', 'backpack', 'toolbox', 'drill', 'box', 'tent'];

/** The whole story once, in one theme. Whole screens are kept from the dark one only. */
async function walk(browser, theme) {
  const main = theme === 'dark';
  const say = (step) => console.log(`${theme}: ${step}`);
  const keep = (phone, name, marks) => (main ? shoot(phone, name, marks) : undefined);
  const mara = await openPhone(browser, await signIn('mara@example.test'), theme);
  const { page } = mara;
  const label = (key) => page.getByRole('button', { name: new RegExp(`^${LABELS[key]}\\s*,\\s*\\d+$`) }).filter({ visible: true });
  const labels = () => Object.fromEntries(Object.keys(LABELS).map((key) => [`label-${key}`, label(key)]));
  const room = () => page.getByLabel('A room with your things where you keep them').filter({ visible: true }).locator('xpath=..');
  const row = (name) => page.getByRole('button', { name: new RegExp(`^${name}\\. `) }).filter({ visible: true });
  const stage = () => page.getByLabel('Tent, shown in 3D').filter({ visible: true });
  // The square the object is drawn in; the turn pictures are the same square.
  const object = () => stage().locator('div[style*="width: 342"]').first();
  const loan = () => mara.text('With Leo Cruz').locator('xpath=../..');
  const strip = () => mara.text('Fri').first().locator('xpath=../../..');
  const toast = (text) => mara.text(text, false).first().locator('xpath=ancestor::*[@role="alert"][1]');
  const tabs = () => page.getByRole('tablist').filter({ has: page.getByRole('tab', { name: 'Profile' }) }).filter({ visible: true });

  /** Tapped in the room itself, as the story shows. */
  const tapTent = async () => {
    const tent = await place(mara.standing('tent'));
    await page.mouse.click(tent.x + tent.width / 2, tent.y + tent.height * 0.7365 - 20);
    await page.waitForURL(/\/app\/items\/\d+$/);
  };

  say('the room');
  await mara.open('/app/tabs/items');
  await keep(mara, 'home-aparador', { ...labels(), room: room(), 'row-first': row('Kamera'), ...Object.fromEntries(KINDS.map((kind) => [`thing-${kind}`, mara.standing(kind)])) });
  await lift(mara, theme, 'room-empty', room(), { pad: 0, without: [page.locator('img[src*="objects/room/"]').locator('xpath=../..'), ...Object.keys(LABELS).map(label)] });
  await lift(mara, theme, 'room-full', room(), { pad: 0, without: Object.keys(LABELS).map(label) });
  await lift(mara, theme, 'label-aparador-on', label('aparador'));
  await lift(mara, theme, 'label-bodega', label('bodega'));
  await lift(mara, theme, 'row-kamera', row('Kamera'));

  await label('kwarto').click();
  await keep(mara, 'home-kwarto', { ...labels(), room: room() });
  await lift(mara, theme, 'label-kwarto-on', label('kwarto'));
  await lift(mara, theme, 'label-aparador', label('aparador'));

  await label('bodega').click();
  await keep(mara, 'home-bodega', { ...labels(), room: room(), 'thing-tent': mara.standing('tent') });
  await lift(mara, theme, 'label-bodega-on', label('bodega'));
  await lift(mara, theme, 'label-kwarto', label('kwarto'));
  await lift(mara, theme, 'row-tent', row('Tent'), { scroll: true });

  say('the tent, turned');
  await tapTent();
  const tentPath = new URL(page.url()).pathname;
  await mara.settle();
  const square = await place(object());
  if (Math.abs(square.width - 342.24) > 1) throw new Error(`The turntable's square was not found: ${JSON.stringify(square)}`);
  await keep(mara, 'tent', { stage: stage(), object: object(), back: mara.button('Back'), place: mara.text('Bodega') });
  if (main) {
    await object().evaluate((node) => { node.style.opacity = '0'; });
    await shoot(mara, 'tent-stage', { stage: stage(), object: object() });
    await object().evaluate((node) => { node.style.opacity = ''; });
    // One real drag, 11 points for each 24th of a turn, to have the page as it is afterwards.
    await page.mouse.move(130, 260);
    await page.mouse.down();
    await page.mouse.move(130 + 11 * 8, 262, { steps: 16 });
    await page.mouse.up();
    await shoot(mara, 'tent-turned', { stage: stage(), object: object() });
    await object().evaluate((node) => { node.style.opacity = '0'; });
    await shoot(mara, 'tent-stage-turned', { stage: stage(), object: object() });
    await object().evaluate((node) => { node.style.opacity = ''; });
  }

  say('Leo asks');
  const leo = await openPhone(browser, await signIn('leo@example.test'), theme);
  await leo.setDay('fri', '10:02');
  await leo.open('/app/tabs/borrowed');
  const shared = leo.page.getByRole('button', { name: /^Tent\. / }).filter({ visible: true });
  await keep(leo, 'leo-friends', { 'row-tent': shared });
  await shared.click();
  await leo.page.locator('input[type=date]').fill(DUE);
  await leo.page.getByPlaceholder('What you need it for').fill('Camping kami sa weekend!');
  await leo.page.evaluate(() => document.activeElement?.blur());
  await keep(leo, 'leo-ask', { send: leo.button('Send request'), date: leo.page.locator('input[type=date]'), message: leo.page.getByPlaceholder('What you need it for') });
  await leo.button('Send request').click();
  await leo.text('You asked Mara for the tent').waitFor();
  await leo.page.waitForTimeout(500);
  await keep(leo, 'leo-asked');
  await leo.page.context().close();

  say('Mara lends it');
  await mara.setDay('fri', '10:05');
  await mara.open('/app/tabs/items');
  await label('bodega').click();
  await keep(mara, 'home-asked', { ...labels(), 'tab-borrowing': mara.tab(/^Borrowing/), badge: mara.tab(/^Borrowing/).getByText('1', { exact: true }), 'thing-tent': mara.standing('tent') });
  await lift(mara, theme, 'tabs-asked', tabs(), { pad: 0 });
  await mara.tab(/^Borrowing/).click();
  const lend = mara.button('Lend Tent');
  const request = lend.locator('xpath=../..');
  await keep(mara, 'borrow-asked', { lend, decline: mara.button('Decline the request for Tent'), request, strip: strip() });
  await lift(mara, theme, 'request', request);
  await lift(mara, theme, 'button-lend', lend);
  await lift(mara, theme, 'strip-asked', strip());
  await lend.click();
  await mara.text('Tent is lent to Leo').waitFor();
  await page.waitForTimeout(500);
  await keep(mara, 'borrow-lent-toast', { toast: toast('Tent is lent to Leo'), strip: strip() });
  await lift(mara, theme, 'toast-lent', toast('Tent is lent to Leo'));

  say('the days go by');
  for (const day of Object.keys(DAYS)) {
    setServerClock(`${DAYS[day]} 02:10:00`);
    await mara.setDay(day, '10:10');
    await mara.open('/app/tabs/borrowed');
    const bar = page.getByRole('button', { name: 'Tent, lent to Leo' }).filter({ visible: true });
    await keep(mara, `borrow-${day}`, { strip: strip(), bar: bar.locator('div').first() });
    await lift(mara, theme, `strip-${day}`, strip());
    await mara.open(tentPath);
    await keep(mara, `loan-${day}`, { loan: loan(), object: object(), returned: mara.button('Mark as returned') });
    await lift(mara, theme, `loan-${day}`, loan());
  }

  say('it comes back');
  await mara.open('/app/tabs/items');
  await label('bodega').click();
  await keep(mara, 'home-away', { ...labels(), 'thing-tent': mara.standing('tent') });
  await lift(mara, theme, 'row-tent-away', row('Tent'), { scroll: true });
  // From here by tapping, so the page behind it is the room and Back goes there.
  await tapTent();
  await mara.settle();
  await lift(mara, theme, 'button-returned', mara.button('Mark as returned'));
  await mara.button('Mark as returned').click();
  await mara.text('Tent is back').waitFor();
  await page.waitForTimeout(500);
  await keep(mara, 'tent-returned-toast', { toast: toast('Tent is back'), object: object(), back: mara.button('Back') });
  await lift(mara, theme, 'toast-returned', toast('Tent is back'));
  await page.clock.runFor(4000);
  await keep(mara, 'tent-returned', { object: object(), back: mara.button('Back') });
  await mara.button('Back').click();
  await page.waitForURL(/tabs\/items/);
  await keep(mara, 'home-back', { ...labels(), room: room(), 'thing-tent': mara.standing('tent') });
  await page.context().close();
}

function copyObjects() {
  const folders = { still: 'objects/still', room: 'objects/room', turn: `objects/${HERO}-turn` };
  for (const [from, to] of Object.entries(folders)) {
    mkdirSync(join(PUBLIC, to), { recursive: true });
    for (const file of readdirSync(join(BIG, from))) copyFileSync(join(BIG, from, file), join(PUBLIC, to, file));
  }
}

const started = Date.now();
for (const folder of ['shots', 'pieces', 'objects']) rmSync(join(PUBLIC, folder), { recursive: true, force: true });
for (const folder of ['shots', 'pieces/dark', 'pieces/light']) mkdirSync(join(PUBLIC, folder), { recursive: true });
await drawObjects();
copyObjects();
if (!process.argv.includes('--keep-web')) buildWeb();
const browser = await chromium.launch();
try {
  for (const theme of ['dark', 'light']) {
    const stop = await startServers(`${DAYS.fri} 02:00:00`);
    try { await walk(browser, theme); } finally { stop(); }
  }
} finally {
  await browser.close();
}
if (problems.length) throw new Error(`The app had problems:\n${[...new Set(problems)].join('\n')}`);
writeFileSync(join(PROMO, 'src/shots.json'), `${JSON.stringify({ phone: { ...PHONE, scale: SCALE, insets: INSETS }, turns: { count: TURNS, folder: `objects/${HERO}-turn`, pointsPerTurn: 11 * 24 }, shots, pieces }, null, 1)}\n`);
console.log(`${Object.keys(shots).length} screens and ${Object.keys(pieces).length} pieces in ${Math.round((Date.now() - started) / 1000)} s`);
