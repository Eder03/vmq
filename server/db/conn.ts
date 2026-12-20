import { MongoClient } from "mongodb";
import type { AnyError, Db as MongoDb } from "mongodb";
//Url zu MongoDB Atlas
const Db = process.env.ATLAS_URI;

//MongoDB Connection mit der Datenbank URL in der.env Datei wird erstellt
// Die 4.x-Optionen useNewUrlParser/useUnifiedTopology sind No-ops und entfallen.
const client = new MongoClient(Db ?? "mongodb://invalid");

let _db: MongoDb | undefined;

//Verbindung zu Datenbank wird hergestellt
export function connectToServer(callback: (err?: AnyError) => void) {
  if (!Db) {
    console.error("ATLAS_URI is not set (config.env), cannot connect to MongoDB.");
    process.exit(1);
  }
  client.connect(function (err, db) {
    // Überprüfung ob die DB existiert
    if (db)
    {
      _db = db.db("VMQ");
      console.log("Successfully connected to MongoDB."); 
    }
    return callback(err);
  });
}

export function getDb(): MongoDb {
  if (!_db) throw new Error("Database not connected yet");
  return _db;
}
