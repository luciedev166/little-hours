import { openDatabaseSync } from "expo-sqlite";
import "./db"; // creates the tasks table first
import { Palette } from "./palettes";
import { emptyDay, sleepMinutes, TARGET_HOURS } from "./records";
import { getStreaks } from "./streaks";
import "./theme"; // creates the settings table first

const db = openDatabaseSync("little-hours.db");
const count = (sql: string) => db.getFirstSync<{ n: number }>(sql)!.n;

const nightsOnTarget = () =>
  db
    .getAllSync<{ bed: string; wake: string }>("SELECT bed, wake FROM days WHERE bed IS NOT NULL AND wake IS NOT NULL")
    .filter((night) => sleepMinutes({ ...emptyDay, ...night })! >= TARGET_HOURS * 60).length;

// Each theme belongs to one part of the app. Change the goals here.
// Totals never go down, and Me counts rated days, whatever the rating was.
export const THEMES: { name: Palette; label: string; goal: number; hint: string; have: () => number }[] = [
  { name: "blue", label: "Dusty blue", goal: 0, hint: "", have: () => 0 },
  { name: "honey", label: "Honey", goal: 25, hint: "tasks finished", have: () => count("SELECT COUNT(*) AS n FROM tasks WHERE completed_at IS NOT NULL") },
  { name: "sage", label: "Sage", goal: 7, hint: "days with time in nature", have: () => count("SELECT COUNT(*) AS n FROM days WHERE nature = 1") },
  { name: "lavender", label: "Lavender", goal: 7, hint: `nights of ${TARGET_HOURS}h sleep or more`, have: nightsOnTarget },
  { name: "peach", label: "Peach", goal: 10, hint: "days rated in your journal", have: () => count("SELECT COUNT(DISTINCT date) AS n FROM entries WHERE COALESCE(physical, mental, goals) IS NOT NULL") },
  { name: "starlight", label: "Starlight", goal: 7, hint: "days of writing in a row", have: () => getStreaks().writing.best },
];

// An unlock is written down, so undoing something never takes a theme away
export function checkUnlocks() {
  return THEMES.map(({ have, ...theme }) => {
    const key = `unlocked:${theme.name}`;
    const done = have();
    if (done >= theme.goal) db.runSync("INSERT OR IGNORE INTO settings VALUES (?, 'yes')", key);
    const open = !!db.getFirstSync("SELECT key FROM settings WHERE key = ?", key);
    return { ...theme, done, open };
  });
}
