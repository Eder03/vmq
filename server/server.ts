import "./env.ts";
import {daily} from "./daily.ts";
import express from "express";
import cors from "cors";
import recordRoutes from "./routes/record.ts";
// get driver connection
import * as dbo from "./db/conn.ts";

const app = express();
const port = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());
app.use(daily);
app.use(recordRoutes);
 
//Datei um den Server zu starten
app.listen(port, () => {
  // perform a database connection when server starts
  dbo.connectToServer(function (err) {
    if (err) console.error(err);
 
  });
  console.log(`Server is running on port: ${port}`);
});
