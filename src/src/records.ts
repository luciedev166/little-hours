import { File, Paths } from "expo-file-system";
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
for (const column of ["days ADD COLUMN prompt", "days ADD COLUMN answer", "days ADD COLUMN extra", "photos ADD COLUMN source", "photos ADD COLUMN entry_id"]) {
  try {
    db.execSync(`ALTER TABLE ${column} TEXT`);
  } catch {}
}

db.execSync(`CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, kind TEXT NOT NULL,
  title TEXT NOT NULL, time TEXT NOT NULL, body TEXT NOT NULL,
  physical INTEGER, mental INTEGER, goals INTEGER
)`);

// Move writing from the old one-per-day columns into entries (empties them, so it runs once)
db.withTransactionSync(() => {
  db.execSync(`
    INSERT INTO entries (date, kind, title, time, body)
      SELECT date, 'reflection', COALESCE(prompt, 'Reflection'), '',
        TRIM(COALESCE(answer, '') || char(10) || COALESCE(extra, ''), char(10))
      FROM days WHERE COALESCE(answer, extra) IS NOT NULL;
    INSERT INTO entries (date, kind, title, time, body, physical, mental, goals)
      SELECT date, 'journal', '', '', COALESCE(journal, ''), physical, mental, goals FROM days
      WHERE COALESCE(journal, physical, mental, goals) IS NOT NULL
        OR date IN (SELECT date FROM photos WHERE entry_id IS NULL AND source IS NOT 'nature');
    INSERT INTO entries (date, kind, title, time, body)
      SELECT DISTINCT date, 'journal', '', '', '' FROM photos
      WHERE entry_id IS NULL AND source IS NOT 'nature'
        AND date NOT IN (SELECT date FROM entries WHERE kind = 'journal');
    UPDATE photos SET entry_id = (SELECT id FROM entries e WHERE e.date = photos.date AND e.kind = 'journal' LIMIT 1)
      WHERE entry_id IS NULL AND source IS NOT 'nature';
    UPDATE days SET prompt = NULL, answer = NULL, extra = NULL, journal = NULL, physical = NULL, mental = NULL, goals = NULL;
  `);
});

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

// Ratings are the average of that day's journal entries
export function getDay(date: string): Day {
  const day = db.getFirstSync<Day>("SELECT * FROM days WHERE date = ?", date) ?? emptyDay;
  const ratings = db.getFirstSync<Pick<Day, "physical" | "mental" | "goals">>(
    "SELECT ROUND(AVG(physical), 1) AS physical, ROUND(AVG(mental), 1) AS mental, ROUND(AVG(goals), 1) AS goals FROM entries WHERE date = ?",
    date
  );
  return { ...day, ...ratings };
}

// Saving again replaces the same row, so there are no duplicates
export function saveDay(date: string, day: Day) {
  const keys = Object.keys(emptyDay) as (keyof Day)[];
  db.runSync(
    `INSERT OR REPLACE INTO days (date, ${keys.join(", ")}) VALUES (?${", ?".repeat(keys.length)})`,
    [date, ...keys.map((key) => (day[key] === "" || ["physical", "mental", "goals"].includes(key) ? null : day[key]))]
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
     UNION SELECT date FROM entries
     UNION SELECT date FROM photos WHERE entry_id IS NULL OR entry_id > 0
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

type Photo = { id: number; name: string; source: string | null };

export function getPhotos(date: string, entryId?: number) {
  return entryId === undefined
    ? db.getAllSync<Photo>("SELECT id, name, source FROM photos WHERE date = ? AND source = 'nature'", date)
    : db.getAllSync<Photo>("SELECT id, name, source FROM photos WHERE entry_id = ?", entryId);
}

export function addPhoto(date: string, name: string, source: string, entryId: number | null = null) {
  db.runSync("INSERT INTO photos (date, name, source, entry_id) VALUES (?, ?, ?, ?)", date, name, source, entryId);
}

export function movePhotos(from: number, to: number) {
  db.runSync("UPDATE photos SET entry_id = ? WHERE entry_id = ?", to, from);
}

export function removeEntryPhotos(entryId: number) {
  // Delete our copies too, so they don't keep taking up space
  for (const photo of getPhotos("", entryId)) {
    const file = new File(Paths.document, photo.name);
    if (file.exists) file.delete();
  }
  db.runSync("DELETE FROM photos WHERE entry_id = ?", entryId);
}

export function removePhoto(id: number) {
  db.runSync("DELETE FROM photos WHERE id = ?", id);
}
