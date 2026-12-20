// ESM hoists imports, so config.env has to load in its own module that server.ts imports first.
import dotenv from "dotenv";
dotenv.config({ path: "./config.env" });
