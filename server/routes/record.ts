import express from "express";
// DB Connection
import * as dbo from "../db/conn.ts";
import type { AnyError, InsertOneResult, UpdateResult, Document } from "mongodb";
import { toMusicDoc } from "../music.ts";
import { sendDbError } from "./dbError.ts";

// Wird genutzt um die API Endpoint Routen zu setzen und sich zu verbinden
const recordRoutes = express.Router();


// Alle Datenbank Einträge werden mittels GET zurückgegeben
recordRoutes.route("/getAll").get(function (req, res) {
  const db_connect = dbo.getDb();
  db_connect
    .collection("Music")
    .find().sort({game: 1}).collation({locale: "en"})
    .toArray(function (err, result) {
      if (err) return sendDbError(res, err);
      res.json(result);
    });
});

//Alle Namen der Spiele wird zurückgegeben
recordRoutes.route("/getGames").get(function (req, res) {
  const db_connect = dbo.getDb();
  db_connect
    .collection("Music")
    .find().sort({game: 1}).project({game:1, _id:0})
    .toArray(function (err, result) {
      if (err) return sendDbError(res, err);
      res.json(result);
    });
});

// POST request um Datenbankeinträge hinzuzufügen
recordRoutes.route("/addMusic").post(function (req, response) {
    const db_connect = dbo.getDb();
    const musicObj = toMusicDoc(req.body);
    //InsertOne
    db_connect.collection("Music").insertOne(musicObj, function (err?: AnyError, res?: InsertOneResult) {
      if (err) return sendDbError(response, err);
      response.json(res);
    });
  });

  //Neues Songobjekt wird einem Spiel hinzugefügt
  recordRoutes.route("/update").post(function (req, response) {
    const db_connect = dbo.getDb();
    //Daten der Datenbank
    const myquery = { game: req.body.game};
    //Neues Songobjekt
    const newvalues = {
      $push: {
        songs: req.body.songs
      },
    };
    //UpdateOne
    db_connect
      .collection("Music")
      .updateOne(myquery, newvalues, function (err, res) {
        if (err) return sendDbError(response, err);
        console.log("1 document updated");
        response.json(res);
      });
  });

  // NEUE ROUTE: Bestehenden Song bearbeiten
  recordRoutes.route("/editSong").post(function (req, response) {
    const db_connect = dbo.getDb();
    
    // Finde das Spiel und den spezifischen Song im Array.
    // Damit das Überschreiben klappt, falls die YouTube-ID (link) im Frontend 
    // geändert wird, sollte idealerweise `oldLink` vom Frontend mitgeschickt werden.
    const myquery = { 
      game: req.body.game, 
      "songs.link": req.body.oldLink || req.body.songs.link 
    };
    
    // Aktualisiere die Werte des gefundenen Array-Elements mittels Positionsoperator ($)
    const newvalues = {
      $set: {
        "songs.$.name": req.body.songs.name,
        "songs.$.link": req.body.songs.link,
        "songs.$.composers": req.body.songs.composers,
        "songs.$.songapproved": req.body.songs.songapproved
      },
    };

    db_connect
      .collection("Music")
      .updateOne(myquery, newvalues, function (err, res) {
        if (err) return sendDbError(response, err);
        console.log("1 song edited");
        response.json(res);
      });
  });

  // NEUE ROUTE: Game Info bearbeiten
  recordRoutes.route("/editGameInfo").post(function (req, response) {
    const db_connect = dbo.getDb();
    
    const myquery = { game: req.body.oldGame };
    
    const newvalues = {
      $set: {
        game: req.body.newGameData.game,
        series: req.body.newGameData.series,
        publisher: req.body.newGameData.publisher,
        developer: req.body.newGameData.developer,
        platforms: req.body.newGameData.platforms,
        genres: req.body.newGameData.genres
      },
    };

    db_connect
      .collection("Music")
      .updateOne(myquery, newvalues, function (err, res) {
        if (err) return sendDbError(response, err);
        console.log("1 game info updated");
        response.json(res);
      });
  });

  //Approve all games
  recordRoutes.route("/approveGame").post(function (req, response) {
    const db_connect = dbo.getDb();
    //Alle Spiele, wo approved false ist
    const myquery = { approved: false};
    const newvalues = {
      $set: {
        approved: true
      },
    };
    //Update All
    db_connect
      .collection("Music")
      .updateMany(myquery, newvalues, function (err?: AnyError, res?: UpdateResult | Document) {
        if (err) return sendDbError(response, err);
        console.log(res?.modifiedCount + " games succesfully approved");
        response.json(res);
      });
  });

  //Delete all unapproved games
  recordRoutes.route("/del").delete((req, response) => {

    const db_connect = dbo.getDb();
    //Alle Spiele, wo approved false ist
    const myquery = { approved: false};
    db_connect.collection("Music").deleteMany(myquery, function (err, obj) {
      if (err) return sendDbError(response, err);
      console.log("1 document deleted");
      response.json(obj);
    });
  });

  

export default recordRoutes;