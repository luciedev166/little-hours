import { openDatabaseSync } from "expo-sqlite";
import { today, weekStart } from "./dates";

const db = openDatabaseSync("little-hours.db");

db.execSync(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    week_start TEXT NOT NULL,
    planned_day TEXT,
    completed_at TEXT,
    deleted_at TEXT
  );
`);

export type Task = {
  id: number;
  title: string;
  planned_day: string | null;
  completed_at: string | null;
};

export function getTodayTasks() {
  return db.getAllSync<Task>(
    "SELECT * FROM tasks WHERE planned_day = ? AND deleted_at IS NULL ORDER BY id",
    today(),
  );
}

export function getWeekTasks() {
  return db.getAllSync<Task>(
    "SELECT * FROM tasks WHERE week_start = ? AND deleted_at IS NULL ORDER BY planned_day IS NULL, planned_day, id",
    weekStart(),
  );
}

export function addTask(title: string, day: string | null) {
  db.runSync(
    "INSERT INTO tasks (title, week_start, planned_day) VALUES (?, ?, ?)",
    title,
    weekStart(),
    day,
  );
}

export function updateTask(id: number, title: string, day: string | null) {
  db.runSync(
    "UPDATE tasks SET title = ?, planned_day = ? WHERE id = ?",
    title,
    day,
    id,
  );
}

export function toggleTask(task: Task) {
  db.runSync(
    "UPDATE tasks SET completed_at = ? WHERE id = ?",
    task.completed_at ? null : new Date().toISOString(),
    task.id,
  );
}

export function deleteTask(id: number) {
  db.runSync(
    "UPDATE tasks SET deleted_at = ? WHERE id = ?",
    new Date().toISOString(),
    id,
  );
}
