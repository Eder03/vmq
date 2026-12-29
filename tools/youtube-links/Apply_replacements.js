'use strict';
const { ObjectId } = require('mongodb');
const { main, read, id, inspect, save } = require('./Check_links.js');
async function apply(music) {
  const write = process.argv.includes('--apply');
  const data = read();
  const rows = data.entries.filter((r) => r.approved === true);
  console.log(
    write ? 'Schreibmodus' : 'Vorschau ohne Änderungen',
    data.database + '.Music',
    rows.length + ' Freigaben',
  );
  const seen = new Set();
  for (const row of rows) {
    const key = row.docId + ':' + row.index;
    if (
      !/^[a-f0-9]{24}$/.test(row.docId) ||
      !Number.isSafeInteger(row.index) ||
      row.index < 0 ||
      typeof row.song !== 'string' ||
      typeof row.title !== 'string' ||
      !(row.oldLink === null || typeof row.oldLink === 'string') ||
      !id(row.newLink) ||
      seen.has(key)
    )
      throw Error('Ungültige oder doppelte Freigabe: ' + key);
    seen.add(key);
  }
  const checks = await inspect(rows.flatMap((r) => [id(r.newLink), id(r.oldLink)]));
  const log = { database: data.database, collection: data.collection, changes: [] };
  const file = 'backup-' + new Date().toISOString().replaceAll(':', '-') + '.json';
  let conflicts = 0,
    accepted = 0;
  for (const row of rows) {
    const _id = new ObjectId(row.docId);
    const doc = await music.findOne({ _id }, { projection: { game: 1, songs: 1 } });
    const song = doc?.songs?.[row.index];
    const next = id(row.newLink);
    const previous = id(row.oldLink);
    const label = row.title + ' · ' + row.song;
    const skip = (reason) => {
      conflicts++;
      console.warn('Übersprungen:', label, '–', reason);
    };
    if (!song || song.name !== row.song || doc.game !== row.title) {
      skip('Titel oder Songposition verändert');
      continue;
    }
    if (song.link === next) {
      console.log('Schon aktuell:', label);
      continue;
    }
    if ((song.link ?? null) !== row.oldLink) {
      skip('Alter Link nicht mehr aktuell');
      continue;
    }
    if (checks.get(next) !== '') {
      skip(checks.get(next) || 'Neue ID nicht geprüft');
      continue;
    }
    if (previous && previous !== next && !checks.get(previous)) {
      skip('Original wieder verfügbar');
      continue;
    }
    if (doc.songs.some((s, i) => i !== row.index && id(s?.link) === next)) {
      skip('Video bereits beim selben Titel vorhanden');
      continue;
    }
    const target = row.docId + ':' + next;
    if (seen.has('target:' + target)) {
      skip('Doppelter Ersatz');
      continue;
    }
    seen.add('target:' + target);
    console.log(label, row.oldLink, '→', next);
    if (write) {
      const entry = {
        docId: row.docId,
        index: row.index,
        title: row.title,
        song: row.song,
        oldLink: row.oldLink,
        oldFieldPresent: Object.hasOwn(song, 'link'),
        newLink: next,
        status: 'pending',
      };
      log.changes.push(entry);
      save(file, log);
      // Match the exact array snapshot to avoid concurrent reorders or duplicate links.
      const result = await music.updateOne(
        { _id, game: doc.game, songs: doc.songs },
        { $set: { ['songs.' + row.index + '.link']: next } },
      );
      entry.status = result.modifiedCount === 1 ? 'updated' : 'conflict';
      save(file, log);
      if (entry.status === 'conflict') {
        skip('Parallel bearbeitet');
        continue;
      }
    }
    accepted++;
  }
  console.log(accepted, write ? 'aktualisiert' : 'geplant', conflicts, 'Konflikte');
  if (log.changes.length) console.log('Sicherungsprotokoll:', file);
  if (conflicts) process.exitCode = 2;
}
if (require.main === module) void main(apply);
