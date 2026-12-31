import { openDatabaseSync } from "expo-sqlite";
import "./db"; // creates the tasks table first
import { Palette } from "./palettes";
import { getStreaks } from "./streaks";
import "./theme"; // creates the settings table first

// Change these to adjust what each theme needs
export const THEMES: { name: Palette; label: string; goal: number; unit: "tasks" | "days" }[] = [
  { name: "blue", label: "Dusty blue", goal: 0, unit: "tasks" },
  { name: "sage", label: "Sage", goal: 10, unit: "tasks" },
  { name: "peach", label: "Peach", goal: 25, unit: "tasks" },
  { name: "lavender", label: "Lavender", goal: 50, unit: "tasks" },
  { name: "starlight", label: "Starlight", goal: 7, unit: "days" },
];

const db = openDatabaseSync("little-hours.db");

// Every task ever finished counts, even after its list was cleared
const finished = () =>
  db.getFirstSync<{ n: number }>("SELECT COUNT(*) AS n FROM tasks WHERE completed_at IS NOT NULL")!.n;

// An unlock is written down, so unticking a task never takes a theme away
export function checkUnlocks() {
  const have = { tasks: finished(), days: getStreaks().writing.best };
  return THEMES.map((theme) => {
    const key = `unlocked:${theme.name}`;
    const count = have[theme.unit];
    if (count >= theme.goal) db.runSync("INSERT OR IGNORE INTO settings VALUES (?, 'yes')", key);
    const open = !!db.getFirstSync("SELECT key FROM settings WHERE key = ?", key);
    return { ...theme, count, open };
  });
}
