import express from 'express';
// DB Connection
import * as dbo from '../db/conn.ts';
import type { AnyError, UpdateResult, Document } from 'mongodb';
import { MongoServerError, ObjectId } from 'mongodb';
import { toMusicDoc, metadata, songFields } from '../music.ts';
import { sendDbError } from './dbError.ts';

// Wird genutzt um die API Endpoint Routen zu setzen und sich zu verbinden
const recordRoutes = express.Router();

// Alle Datenbank Einträge werden mittels GET zurückgegeben
recordRoutes.route('/getAll').get(function (req, res) {
  const db_connect = dbo.getDb();
  db_connect
    .collection('Music')
    .find(
      req.query.mediaType === 'game' ? { $or: [{ mediaType: 'game' }, { mediaType: { $exists: false } }] } : {},
    )
    .sort({ game: 1 })
    .collation({ locale: 'en' })
    .toArray(function (err, result) {
      if (err) return sendDbError(res, err);
      res.json(result);
    });
});

//Alle Namen der Spiele wird zurückgegeben
recordRoutes.route('/getGames').get(function (req, res) {
  const db_connect = dbo.getDb();
  db_connect
    .collection('Music')
    .find()
    .sort({ game: 1 })
    .project({ game: 1, mediaType: 1, aliases: 1, releaseYear: 1 })
    .toArray(function (err, result) {
      if (err) return sendDbError(res, err);
      res.json(result);
    });
});

recordRoutes.get('/titles/:id', async (req, res) => {
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.sendStatus(400);
  try {
    const doc = await dbo
      .getDb()
      .collection('Music')
      .findOne({ _id: new ObjectId(req.params.id) });
    if (!doc) return res.sendStatus(404);
    res.json(doc);
  } catch (error) {
    sendDbError(res, error as AnyError);
  }
});

// A sparse key protects concurrent submissions without rewriting legacy documents.
async function identifyTitle(doc: ReturnType<typeof metadata>, exclude?: ObjectId) {
  const music = dbo.getDb().collection('Music');
  const title = doc.game.trim().replace(/\s+/g, ' ').toLowerCase();
  const titleKey = JSON.stringify([doc.mediaType, title, doc.releaseYear ?? null]);
  const sameType =
    doc.mediaType === 'game'
      ? { $or: [{ mediaType: 'game' }, { mediaType: { $exists: false } }] }
      : { mediaType: doc.mediaType };
  const existing = await music.findOne(
    {
      ...sameType,
      ...(exclude && { _id: { $ne: exclude } }),
      releaseYear: doc.releaseYear ?? null,
      $and: [{ $or: [{ titleKey }, { game: doc.game }] }],
    },
    { projection: { _id: 1 }, collation: { locale: 'en', strength: 2 } },
  );
  if (existing) return null;
  await music.createIndex({ titleKey: 1 }, { unique: true, sparse: true });
  return titleKey;
}

recordRoutes.post('/addMusic', async (req, res) => {
  let doc;
  try {
    doc = toMusicDoc(req.body);
  } catch {
    return res.sendStatus(400);
  }
  try {
    const titleKey = await identifyTitle(doc);
    if (!titleKey) return res.sendStatus(409);
    res.json(
      await dbo
        .getDb()
        .collection('Music')
        .insertOne({ ...doc, titleKey }),
    );
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return res.sendStatus(409);
    sendDbError(res, error as AnyError);
  }
});

// Resolve each change by immutable title ID. A title rename cannot redirect a write.
recordRoutes.post(['/update', '/editSong', '/editGameInfo'], async (req, res) => {
  const body = req.body;
  if (typeof body?.id !== 'string' || !/^[a-f0-9]{24}$/i.test(body.id)) return res.sendStatus(400);
  const _id = new ObjectId(body.id);
  const music = dbo.getDb().collection('Music');
  try {
    const existing = await music.findOne({ _id }, { projection: { mediaType: 1 } });
    if (!existing) return res.sendStatus(404);
    const mediaType = existing.mediaType ?? 'game';
    let result;
    if (req.path === '/editGameInfo') {
      let fields;
      try {
        fields = metadata({ ...body.newGameData, mediaType });
      } catch {
        return res.sendStatus(400);
      }
      const titleKey = await identifyTitle(fields, _id);
      if (!titleKey) return res.sendStatus(409);
      result = await music.updateOne({ _id }, { $set: { ...fields, titleKey } });
    } else {
      let song;
      try {
        song = songFields(body.songs, mediaType);
      } catch {
        return res.sendStatus(400);
      }
      if (req.path === '/update') {
        result = await music.updateOne({ _id, 'songs.link': { $ne: song.link } }, { $push: { songs: song } });
      } else {
        if (typeof body.oldLink !== 'string') return res.sendStatus(400);
        const filter = {
          _id,
          'songs.link': body.oldLink,
          ...(body.oldLink !== song.link && { $and: [{ 'songs.link': { $ne: song.link } }] }),
        };
        const fields = Object.fromEntries(Object.entries(song).map(([k, v]) => ['songs.$.' + k, v]));
        result = await music.updateOne(filter, { $set: fields });
      }
    }
    if (!result.matchedCount) return res.sendStatus(409);
    res.json(result);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return res.sendStatus(409);
    sendDbError(res, error as AnyError);
  }
});

//Approve all games
recordRoutes.route('/approveGame').post(function (req, response) {
  const db_connect = dbo.getDb();
  //Alle Spiele, wo approved false ist
  const myquery = { approved: false };
  const newvalues = {
    $set: {
      approved: true,
    },
  };
  //Update All
  db_connect
    .collection('Music')
    .updateMany(myquery, newvalues, function (err?: AnyError, res?: UpdateResult | Document) {
      if (err) return sendDbError(response, err);
      console.log(res?.modifiedCount + ' games succesfully approved');
      response.json(res);
    });
});

//Delete all unapproved games
recordRoutes.route('/del').delete((req, response) => {
  const db_connect = dbo.getDb();
  //Alle Spiele, wo approved false ist
  const myquery = { approved: false };
  db_connect.collection('Music').deleteMany(myquery, function (err, obj) {
    if (err) return sendDbError(response, err);
    console.log('1 document deleted');
    response.json(obj);
  });
});

export default recordRoutes;
