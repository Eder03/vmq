import { MongoClient } from "mongodb";
import type { AnyError, Db as MongoDb, MongoClientOptions } from "mongodb";
//Url zu MongoDB Atlas
// shortcut: missing ATLAS_URI is not checked (same as before), resolve in step 2
const Db = process.env.ATLAS_URI!;

//MongoDB Connection mit der Datenbank URL in der.env Datei wird erstellt
// shortcut: legacy options are not in the 4.x types but kept to not change behavior, resolve in step 2
const client = new MongoClient(Db, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
} as MongoClientOptions);
 
let _db: MongoDb | undefined;
 
//Verbindung zu Datenbank wird hergestellt
export function connectToServer(callback: (err?: AnyError) => void) {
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
 
// shortcut: returns undefined before the connection is up (routes then throw, same as before), resolve in step 2
export function getDb(): MongoDb {
  return _db!;
}
