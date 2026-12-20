// Starts in-memory MongoDB, REST API, socket server and frontend against each other.
import { spawn, execSync, type ChildProcess } from 'node:child_process';
import { join } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { seed } from './seed';

export const PORTS = { api: 5055, socket: 5056, web: 3055 };
const root = join(import.meta.dirname, '..');

function start(cwd: string, cmd: string, env: Record<string, string>): ChildProcess {
  const child = spawn(cmd, { cwd: join(root, cwd), shell: true, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stderr?.on('data', (d) => process.env.E2E_DEBUG && process.stderr.write(`[${cwd || 'web'}] ${d}`));
  child.stdout?.on('data', (d) => process.env.E2E_DEBUG && process.stdout.write(`[${cwd || 'web'}] ${d}`));
  return child;
}

function kill(child: ChildProcess) {
  if (!child.pid) return;
  // npm spawns grandchildren; only a tree kill stops them on Windows
  if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
  else process.kill(-child.pid);
}

async function waitFor(url: string, ms = 120_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if ((await fetch(url)).ok) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`timeout waiting for ${url}`);
}

export default async function globalSetup() {
  const mongo = await MongoMemoryServer.create({ binary: { version: '7.0.14' } }) // signed LTS build; unsigned 8.x is blocked by Windows Smart App Control;
  const count = await seed(mongo.getUri());
  console.log(`seeded ${count} games`);

  const api = `http://localhost:${PORTS.api}`;
  const procs = [
    start('server', 'npm start', { ATLAS_URI: mongo.getUri(), PORT: String(PORTS.api) }),
    start('socketio-server', 'npm start', { API_URL: api, PORT: String(PORTS.socket) }),
    // --bypass-lock: Vite 8 refuses a second dev server per project, e2e must run next to `npm start`
    start('', 'npm start -- --bypass-lock', {
      PORT: String(PORTS.web), BROWSER: 'none',
      
      VITE_API_URL: api, VITE_SOCKET_URL: `http://localhost:${PORTS.socket}`,
    }),
  ];

  const teardown = async () => { procs.forEach((p) => { try { kill(p); } catch { /* already gone */ } }); await mongo.stop(); };
  try {
    await waitFor(`${api}/getGames`);
    await waitFor(`http://localhost:${PORTS.socket}/socket.io/?EIO=4&transport=polling`);
    await waitFor(`http://localhost:${PORTS.web}/`, 240_000);
  } catch (e) {
    await teardown();
    throw e;
  }
  return teardown;
}
