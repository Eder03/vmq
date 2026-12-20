import type { Response } from "express";

// Respond instead of throwing: a thrown error in a driver callback would crash the process.
export function sendDbError(res: Response, err: unknown) {
  console.error("DB error:", err);
  res.status(500).json({ error: "db error" });
}
