'use strict';
const fs = require('node:fs');
const { MongoClient } = require('mongodb');
const { setTimeout: wait } = require('node:timers/promises');
process.chdir(__dirname);
if (fs.existsSync('.env')) process.loadEnvFile('.env');
const region = (process.env.REGION || 'AT').toUpperCase();
const database = process.env.MONGO_DB || 'VMQ';
const report = 'ersatz_links.json';
const valid = /^[\w-]{11}$/;
function id(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  if (valid.test(v)) return v;
  try {
    const u = new URL(v);
    if (!['http:', 'https:'].includes(u.protocol)) return null;
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    const [, kind, code] = u.pathname.split('/');
    let key;
    if (host === 'youtu.be') key = kind;
    if (['youtube.com', 'youtube-nocookie.com'].includes(host))
      key =
        kind === 'watch' ? u.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(kind) ? code : null;
    return key && valid.test(key) ? key : null;
  } catch {
    return null;
  }
}
function reason(video) {
  if (!video) return 'Nicht verfügbar (privat, gelöscht oder unbekannt)';
  const s = video.status,
    c = video.contentDetails;
  if (!s || !c || typeof s.embeddable !== 'boolean') throw Error('Unvollständige YouTube-Antwort');
  if (s.privacyStatus === 'private') return 'Privat';
  if (!s.embeddable) return 'Einbettung gesperrt';
  if (['failed', 'rejected', 'deleted'].includes(s.uploadStatus)) return 'Upload nicht verfügbar';
  if (c.contentRating?.ytRating === 'ytAgeRestricted') return 'Altersbeschränkung';
  const r = c.regionRestriction;
  if (r?.blocked?.includes(region) || (r?.allowed && !r.allowed.includes(region)))
    return 'Gesperrt in ' + region;
  return '';
}
async function youtube(method, params) {
  const url = new URL('https://www.googleapis.com/youtube/v3/' + method);
  url.search = new URLSearchParams(params);
  for (let i = 0; i < 3; i++) {
    let res;
    try {
      res = await fetch(url, {
        headers: { 'X-Goog-Api-Key': process.env.YOUTUBE_API_KEY || process.env.ytapi },
        signal: AbortSignal.timeout(20000),
      });
    } catch {
      if (i === 2) throw Error('YouTube nicht erreichbar');
    }
    if (!res || res.status === 429 || res.status >= 500) {
      await wait(1000 * 2 ** i);
      continue;
    }
    const json = await res.json();
    if (!res.ok || !Array.isArray(json.items))
      throw Error(
        'YouTube HTTP ' + res.status + ' ' + (json.error?.errors?.[0]?.reason || 'Ungültige Antwort'),
      );
    return json.items;
  }
  throw Error('YouTube vorübergehend nicht erreichbar oder Anfrage-Limit erreicht');
}
async function inspect(keys, api = youtube) {
  const ids = [...new Set(keys.filter(Boolean))];
  const results = new Map();
  for (let n = 0; n < ids.length; n += 50) {
    const block = ids.slice(n, n + 50);
    const items = await api('videos', { part: 'status,contentDetails', id: block.join(',') });
    const found = new Map(items.map((v) => [v.id, v]));
    for (const key of block) results.set(key, reason(found.get(key)));
  }
  return results;
}
async function suggest(row, api = youtube) {
  const q = [row.title, row.song, row.artists, row.mediaType === 'game' ? 'OST' : '']
    .filter(Boolean)
    .join(' ')
    .slice(0, 200);
  const hits = await api('search', {
    part: 'snippet',
    type: 'video',
    videoEmbeddable: 'true',
    regionCode: region,
    q,
    maxResults: 10,
  });
  const candidates = hits
    .map((v) => ({ id: v.id?.videoId, title: v.snippet?.title, channel: v.snippet?.channelTitle }))
    .filter((v) => id(v.id) && v.id !== id(row.oldLink));
  const checks = await inspect(
    candidates.map((v) => v.id),
    api,
  );
  return candidates
    .filter((v) => checks.get(v.id) === '')
    .slice(0, 3)
    .map((v) => ({ ...v, url: 'https://youtu.be/' + v.id }));
}
function save(file, data) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(file + '.tmp', file);
}
async function scan(documents) {
  const rows = [];
  for await (const doc of documents) {
    if (!Array.isArray(doc.songs)) continue;
    doc.songs.forEach((s, index) => {
      if (!s || typeof s !== 'object') return;
      rows.push({
        docId: String(doc._id),
        index,
        title: doc.game,
        mediaType: doc.mediaType || 'game',
        song: s.name,
        artists: [s.artists, s.composers]
          .flat()
          .filter((x) => typeof x === 'string')
          .join(' '),
        oldLink: s.link ?? null,
      });
    });
  }
  console.log(rows.length + ' Songs werden geprüft …');
  const checks = await inspect(rows.map((r) => id(r.oldLink)));
  const entries = [];
  for (const row of rows) {
    const key = id(row.oldLink);
    const problem = key ? checks.get(key) : 'Ungültige oder fehlende Video-ID';
    if (!problem && row.oldLink === key) continue;
    entries.push({
      ...row,
      reason: problem || 'URL in VMQ-ID umwandeln',
      suggestions: [],
      searched: !problem,
      newLink: problem ? '' : key,
      approved: false,
    });
  }
  return {
    version: 1,
    database,
    collection: 'Music',
    region,
    createdAt: new Date().toISOString(),
    total: rows.length,
    entries,
  };
}
function read() {
  const data = JSON.parse(fs.readFileSync(report, 'utf8').replace(/^\uFEFF/, ''));
  if (
    data.version !== 1 ||
    data.database !== database ||
    data.collection !== 'Music' ||
    data.region !== region ||
    !Array.isArray(data.entries)
  )
    throw Error('Bericht, Datenbank oder Region passt nicht');
  return data;
}
async function check(music) {
  const resume = process.argv.includes('--resume');
  if (!resume && fs.existsSync(report))
    throw Error('Bericht existiert. Mit --resume fortsetzen oder für einen neuen Scan umbenennen.');
  const limit = Number(process.env.SEARCH_LIMIT || 50);
  if (!Number.isSafeInteger(limit) || limit < 0) throw Error('SEARCH_LIMIT muss eine ganze Zahl ab 0 sein');
  const data = resume
    ? read()
    : await scan(
        music ? music.find({}, { projection: { game: 1, mediaType: 1, songs: 1 } }) : await apiCatalog(),
      );
  if (!resume) {
    save(report, data);
    fs.writeFileSync(
      'defekte_videos.txt',
      data.entries.map((r) => [r.title, r.song, r.oldLink, r.reason].join(' | ')).join('\n') + '\n',
    );
  }
  console.log(
    data.entries.length +
      ' auffällige Einträge, davon ' +
      data.entries.filter((r) => !r.searched).length +
      ' ohne Suche.',
  );
  let count = 0;
  for (const row of data.entries) {
    if (row.searched || row.approved || row.newLink || count >= limit) continue;
    row.suggestions = await suggest(row);
    row.searched = true;
    save(report, data);
    console.log(
      ++count + ' · ' + row.title + ' / ' + row.song + ' · ' + row.suggestions.length + ' Vorschläge',
    );
  }
  console.log('Gespeichert in ' + report + '. Offene Suchen mit npm run check -- --resume fortsetzen.');
}
// Atlas standard seed list for this cluster only. Never redirect a different Atlas project.
function standardUri(uri) {
  if (!uri.startsWith('mongodb+srv://')) return null;
  const url = new URL(uri);
  if (url.host !== 'vmq.hjmbm.mongodb.net') return null;
  const hosts = ['00', '01', '02'].map((n) => 'vmq-shard-00-' + n + '.hjmbm.mongodb.net:27017').join(',');
  const options = url.searchParams;
  for (const key of [...options.keys()]) {
    if (['ssl', 'tls', 'srvmaxhosts', 'srvservicename'].includes(key.toLowerCase())) options.delete(key);
  }
  options.set('tls', 'true');
  if (![...options.keys()].some((k) => k.toLowerCase() === 'authsource')) options.set('authSource', 'admin');
  if (![...options.keys()].some((k) => k.toLowerCase() === 'replicaset'))
    options.set('replicaSet', 'atlas-kc3hsf-shard-0');
  const credentials = url.username ? url.username + ':' + url.password + '@' : '';
  return 'mongodb://' + credentials + hosts + (url.pathname || '/') + '?' + options;
}
async function connect(uri, Client = MongoClient) {
  async function open(address) {
    const client = new Client(address, { serverSelectionTimeoutMS: 15000 });
    try {
      await client.connect();
      return client;
    } catch (error) {
      await client.close();
      throw error;
    }
  }
  try {
    return await open(uri);
  } catch (error) {
    if (!/^query(Srv|Txt)$/i.test(error.syscall || '') && !/^query(Srv|Txt) /i.test(error.message))
      throw error;
    const fallback = standardUri(uri);
    if (!fallback) throw error;
    console.warn('SRV/TXT-Abfrage fehlgeschlagen. Verbinde über die VMQ-Serverliste mit TLS …');
    return open(fallback);
  }
}
async function apiCatalog() {
  if (database !== 'VMQ') throw Error('Der API-Scan ist auf VMQ beschränkt.');
  console.log('Lese VMQ-Katalog über HTTPS …');
  const response = await fetch('https://vmq.onrender.com/getAll', { signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw Error('VMQ-API HTTP ' + response.status);
  const docs = await response.json();
  if (!Array.isArray(docs) || !docs.length || docs.some((d) => !d?._id || !d.game))
    throw Error('Ungültiger VMQ-Katalog');
  return docs;
}
async function main(fn) {
  let client;
  try {
    const uri = process.env.ATLAS_URI || process.env.MONGODB_URI;
    const withoutMongo =
      fn === check && (process.argv.includes('--api') || process.argv.includes('--resume'));
    if ((!withoutMongo && !uri) || !(process.env.YOUTUBE_API_KEY || process.env.ytapi))
      throw Error('ATLAS_URI und YOUTUBE_API_KEY in .env setzen.');
    if (!/^[A-Z]{2}$/.test(region)) throw Error('REGION muss ein zweistelliger Ländercode sein');
    if (withoutMongo) return await fn(null);
    client = await connect(uri);
    await fn(client.db(database).collection('Music'));
  } catch (e) {
    if (fn === check && !process.argv.includes('--api') && !fs.existsSync(report) && !client)
      console.warn('Alternativer Scan ohne MongoDB-Verbindung: npm run check -- --api');
    console.error(String(e.message).replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[MongoDB]'));
    process.exitCode = 1;
  } finally {
    await client?.close();
  }
}
module.exports = { connect, standardUri, id, reason, inspect, suggest, scan, read, save, main };
if (require.main === module) void main(check);
