import { open } from 'node:fs/promises';
import { MongoClient } from 'mongodb';
import { deserialize } from 'bson';
import dotenv from 'dotenv';

dotenv.config({ path: new URL('./config.env', import.meta.url).pathname });

async function run() {
  const uri = process.env.ATLAS_URI;
  if (!uri) throw new Error('Missing ATLAS_URI');
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--apply')) throw new Error('Invalid arguments');
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
  try {
    await client.connect();
    const music = client.db('VMQ').collection('Music');
    const missing = { mediaType: { $exists: false } };
    const total = await music.countDocuments();
    const pending = await music.countDocuments(missing);
    const games = await music.countDocuments({ mediaType: 'game' });
    console.log({ total, games, pending, other: total - games - pending });
    if (!args.length || !pending) return;
    if (total !== games + pending) throw new Error('Unexpected media types');

    // Keep an exact BSON record of every document we are about to modify.
    const path = 'VMQ-Music-' + Date.now() + '.bson';
    const backup = await open(path, 'wx', 0o600);
    const ids = [];
    try {
      for await (const raw of music.find(missing, { raw: true })) {
        if (!Buffer.isBuffer(raw)) throw new Error('Expected raw BSON');
        const doc = deserialize(raw);
        if (typeof doc.game !== 'string' || !doc.game.trim()) throw new Error('Missing title');
        ids.push(doc._id);
        await backup.writeFile(raw);
      }
      await backup.sync();
    } finally {
      await backup.close();
    }
    if (ids.length !== pending) throw new Error('Catalog changed during backup');
    console.log('Backup', path);
    const result = await music.updateMany({ ...missing, _id: { $in: ids } }, { $set: { mediaType: 'game' } });
    const remaining = await music.countDocuments(missing);
    const verified = await music.countDocuments({ _id: { $in: ids }, mediaType: 'game' });
    console.log({ modified: result.modifiedCount, verified, remaining });
    if (verified !== pending || remaining) throw new Error('Verification failed');
  } finally {
    await client.close();
  }
}

run().catch((error: unknown) => {
  // Driver messages may contain connection details.
  console.error(error instanceof Error && error.constructor === Error ? error.message : 'Migration failed. Check access and backup permissions.');
  process.exitCode = 1;
});
