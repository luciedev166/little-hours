import { openDatabaseSync } from "expo-sqlite";
import "./records"; // creates the older tables first

const db = openDatabaseSync("little-hours.db");

export const RATINGS = ["physical", "mental", "goals"] as const;
export type Kind = "reflection" | "journal";
export type Entry = {
  id: number; date: string; kind: Kind; title: string; time: string; body: string;
  physical: number | null; mental: number | null; goals: number | null;
};

export const getEntries = (date: string) =>
  db.getAllSync<Entry>("SELECT * FROM entries WHERE date = ? ORDER BY time, id", date);

// id 0 means a new entry. Returns the id.
export function saveEntry(e: Entry) {
  const values = [e.date, e.kind, e.title, e.time, e.body, e.physical, e.mental, e.goals];
  if (e.id) {
    db.runSync("UPDATE entries SET date=?, kind=?, title=?, time=?, body=?, physical=?, mental=?, goals=? WHERE id=?", [...values, e.id]);
    return e.id;
  }
  return db.runSync("INSERT INTO entries (date, kind, title, time, body, physical, mental, goals) VALUES (?,?,?,?,?,?,?,?)", values).lastInsertRowId;
}

export const deleteEntry = (id: number) => db.runSync("DELETE FROM entries WHERE id = ?", id);

// Unfinished writing, saved as you type
db.execSync("CREATE TABLE IF NOT EXISTS drafts (key TEXT PRIMARY KEY, date TEXT NOT NULL, data TEXT NOT NULL)");

export type Draft = { entry: Entry; draft: Entry; photoId: number };

export const draftKey = (e: Entry) =>
  e.id ? `entry-${e.id}` : `new-${e.date}-${e.kind}-${e.kind === "reflection" ? e.title : ""}`;

export const getDraft = (key: string): Draft | null => {
  const row = db.getFirstSync<{ data: string }>("SELECT data FROM drafts WHERE key = ?", key);
  return row ? JSON.parse(row.data) : null;
};

export const getDrafts = (date: string): Draft[] =>
  db.getAllSync<{ data: string }>("SELECT data FROM drafts WHERE date = ?", date).map((row) => JSON.parse(row.data));

export const saveDraft = (value: Draft) =>
  db.runSync("INSERT OR REPLACE INTO drafts VALUES (?, ?, ?)", draftKey(value.entry), value.entry.date, JSON.stringify(value));

export const deleteDraft = (key: string) => db.runSync("DELETE FROM drafts WHERE key = ?", key);
