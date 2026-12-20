// Fills the in-memory test DB with a read-only snapshot of the live data.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MongoClient, ObjectId } from 'mongodb';

const CACHE_DIR = join(import.meta.dirname, '.cache');
const CACHE = join(CACHE_DIR, 'music.json');
const LIVE = 'https://vmq.onrender.com/getAll';

export type Game = { _id: string; game: string; series?: string; songs: { name: string; link: string }[] };

// Reads the live API at most once; the cache is gitignored so no solution list lands in the repo.
export async function loadMusic(): Promise<Game[]> {
  if (!existsSync(CACHE)) {
    const res = await fetch(LIVE);
    if (!res.ok) throw new Error(`GET ${LIVE} -> ${res.status}`);
    mkdirSync(CACHE_DIR, { recursive: true });
    writeFileSync(CACHE, await res.text());
  }
  return JSON.parse(readFileSync(CACHE, 'utf8'));
}

export function readCache(): Game[] {
  return JSON.parse(readFileSync(CACHE, 'utf8'));
}

export async function seed(uri: string): Promise<number> {
  const docs = (await loadMusic()).map(({ _id, ...rest }) => ({ ...rest, _id: new ObjectId(_id) }));
  const client = await MongoClient.connect(uri);
  try {
    await client.db('VMQ').collection('Music').insertMany(docs);
  } finally {
    await client.close();
  }
  return docs.length;
}

export function gameByVideo(src: string): Game {
  const link = src.match(/embed\/([\w-]{11})/)?.[1];
  const game = readCache().find((g) => g.songs.some((s) => s.link === link));
  if (!game) throw new Error(`no game for video ${src}`);
  return game;
}
