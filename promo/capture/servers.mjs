// Starts the real app for a capture: Laravel on its own fresh database, and the Expo web build.
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../..');
const WORK = join(HERE, '../.work');
const WEB = join(WORK, 'web');
const CLOCK = join(WORK, 'clock.txt');
const API_PORT = 8123;
const WEB_PORT = 8124;
export const API = `http://127.0.0.1:${API_PORT}/api`;
export const APP = `http://127.0.0.1:${WEB_PORT}`;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.json': 'application/json' };

/** Sets the day it is for the server. The browser is told separately. */
export const setServerClock = (moment) => writeFileSync(CLOCK, moment);

export function buildWeb() {
  execFileSync('npx', ['expo', 'export', '-p', 'web', '--output-dir', WEB], { cwd: join(ROOT, 'frontend'), env: { ...process.env, EXPO_PUBLIC_API_URL: API, CI: '1' }, stdio: ['ignore', 'ignore', 'inherit'] });
}

function serveWeb() {
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, APP).pathname));
    const tries = [path, `${path}.html`, join(path, 'index.html'), path.replace(/^\/app\/items\/\d+$/, '/app/items/[id].html')].map((name) => join(WEB, name));
    const file = tries.find((name) => name.startsWith(WEB) && existsSync(name) && statSync(name).isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  });
  return new Promise((resolve, reject) => server.once('error', reject).listen(WEB_PORT, '127.0.0.1', () => resolve(server)));
}

export async function startServers(moment) {
  mkdirSync(WORK, { recursive: true });
  setServerClock(moment);
  const database = join(WORK, 'capture.sqlite');
  rmSync(database, { force: true });
  writeFileSync(database, '');
  const backend = join(ROOT, 'backend');
  // Everything Laravel needs is given here, so no .env is read for it or written.
  const env = {
    ...process.env, PROMO_CLOCK: CLOCK, APP_ENV: 'local', APP_DEBUG: 'true', APP_KEY: `base64:${randomBytes(32).toString('base64')}`, APP_URL: `http://127.0.0.1:${API_PORT}`,
    DB_CONNECTION: 'sqlite', DB_DATABASE: database, CACHE_STORE: 'array', SESSION_DRIVER: 'array', QUEUE_CONNECTION: 'sync', LOG_CHANNEL: 'null',
  };
  execFileSync('php', ['artisan', 'migrate', '--force'], { cwd: backend, env, stdio: ['ignore', 'ignore', 'inherit'] });
  const seeded = execFileSync('php', ['artisan', 'tinker', `--execute=require '${join(HERE, 'seed.php')}';`], { cwd: backend, env }).toString();
  if (!seeded.includes('SEEDED')) throw new Error(`The seed failed:\n${seeded}`);

  const web = await serveWeb();
  const php = spawn('php', ['-S', `127.0.0.1:${API_PORT}`, '-t', 'public', join(HERE, 'router.php')], { cwd: backend, env, stdio: 'ignore' });
  for (let i = 0; ; i++) {
    if (await fetch(`${API}/items`, { headers: { Accept: 'application/json' } }).then((r) => r.status === 401, () => false)) break;
    if (i > 50) throw new Error('Laravel did not start');
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return () => { php.kill(); web.close(); web.closeAllConnections(); };
}
