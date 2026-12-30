import { openDatabaseSync } from "expo-sqlite";
import { toDay } from "./dates";

export const TARGET_HOURS = 8; // change your sleep target here

const db = openDatabaseSync("little-hours.db");

// One row per date. Empty (null) means "not logged".
db.execSync(`
  CREATE TABLE IF NOT EXISTS days (
    date TEXT PRIMARY KEY,
    journal TEXT, feeling TEXT, learned TEXT, improve TEXT,
    physical INTEGER, mental INTEGER, goals INTEGER,
    bed TEXT, wake TEXT, nature INTEGER, nature_note TEXT
  );
  CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, name TEXT NOT NULL
  );
`);

// New columns for existing databases (fails harmlessly if already there)
for (const column of ["days ADD COLUMN prompt", "days ADD COLUMN answer", "days ADD COLUMN extra", "photos ADD COLUMN source"]) {
  try {
    db.execSync(`ALTER TABLE ${column} TEXT`);
  } catch {}
}

export const emptyDay = {
  prompt: null as string | null,
  answer: null as string | null,
  extra: null as string | null,
  journal: null as string | null,
  feeling: null as string | null,
  learned: null as string | null,
  improve: null as string | null,
  physical: null as number | null,
  mental: null as number | null,
  goals: null as number | null,
  bed: null as string | null,
  wake: null as string | null,
  nature: null as number | null,
  nature_note: null as string | null,
};
export type Day = typeof emptyDay;

export function getDay(date: string): Day {
  return db.getFirstSync<Day>("SELECT * FROM days WHERE date = ?", date) ?? emptyDay;
}

// Saving again replaces the same row, so there are no duplicates
export function saveDay(date: string, day: Day) {
  const keys = Object.keys(emptyDay) as (keyof Day)[];
  db.runSync(
    `INSERT OR REPLACE INTO days (date, ${keys.join(", ")}) VALUES (?${", ?".repeat(keys.length)})`,
    [date, ...keys.map((key) => (day[key] === "" ? null : day[key]))]
  );
}

export function completedOn(date: string) {
  return db.getAllSync<{ id: number; title: string }>(
    "SELECT id, title FROM tasks WHERE date(completed_at, 'localtime') = ?",
    date
  );
}

export function markedDates() {
  const rows = db.getAllSync<{ date: string }>(
    `SELECT date FROM days WHERE COALESCE(answer, extra, journal, feeling, learned, improve,
       physical, mental, goals, bed, nature, nature_note) IS NOT NULL
     UNION SELECT date FROM photos
     UNION SELECT date(completed_at, 'localtime') FROM tasks WHERE completed_at IS NOT NULL`
  );
  return rows.map((row) => row.date);
}

export function sleepMinutes(day: Day) {
  if (!day.bed || !day.wake) return null;
  const toMinutes = (time: string) => Number(time.split(":")[0]) * 60 + Number(time.split(":")[1]);
  return (toMinutes(day.wake) - toMinutes(day.bed) + 1440) % 1440;
}

export function duration(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${Math.round(minutes % 60)}m`;
}

export function lastDays(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return { date: toDay(date), ...getDay(toDay(date)) };
  });
}

export function getPhotos(date: string) {
  return db.getAllSync<{ id: number; name: string; source: string | null }>("SELECT id, name, source FROM photos WHERE date = ?", date);
}

export function addPhoto(date: string, name: string, source: string) {
  db.runSync("INSERT INTO photos (date, name, source) VALUES (?, ?, ?)", date, name, source);
}

export function removePhoto(id: number) {
  db.runSync("DELETE FROM photos WHERE id = ?", id);
}
