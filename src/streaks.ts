import { openDatabaseSync } from "expo-sqlite";
import { today, toDay } from "./dates";
import "./records"; // creates the tables first

const db = openDatabaseSync("little-hours.db");

const shift = (day: string, by: number) => {
  const date = new Date(`${day}T12:00:00`);
  date.setDate(date.getDate() + by);
  return toDay(date);
};

function streak(sql: string) {
  const days = new Set(db.getAllSync<{ date: string }>(sql).map((row) => row.date));

  // Today not logged yet doesn't break the streak
  let day = days.has(today()) ? today() : shift(today(), -1);
  let current = 0;
  for (; days.has(day); day = shift(day, -1)) current++;

  let best = 0;
  let run = 0;
  let last = "";
  for (const date of [...days].sort()) {
    run = last && shift(last, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    last = date;
  }

  const week = [-6, -5, -4, -3, -2, -1, 0].map((i) => {
    const date = shift(today(), i);
    return { date, done: days.has(date) };
  });
  return { current, best, week };
}

export const getStreaks = () => ({
  writing: streak("SELECT DISTINCT date FROM entries WHERE TRIM(body) <> '' OR TRIM(title) <> ''"),
  nature: streak("SELECT date FROM days WHERE nature = 1"),
});
