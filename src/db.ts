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
    today()
  );
}

// Overdue tasks are left out here because they show under Expired
export function getWeekTasks() {
  return db.getAllSync<Task>(
    `SELECT * FROM tasks
     WHERE week_start = ? AND deleted_at IS NULL
       AND (completed_at IS NOT NULL OR planned_day IS NULL OR planned_day >= ?)
     ORDER BY planned_day IS NULL, planned_day, id`,
    weekStart(),
    today()
  );
}

// Unfinished, and past its day (or past its week if it has no day)
export function getExpiredTasks(day = today()) {
  return db.getAllSync<Task>(
    `SELECT * FROM tasks
     WHERE completed_at IS NULL AND deleted_at IS NULL
       AND (planned_day < ? OR (planned_day IS NULL AND week_start < ?))
     ORDER BY COALESCE(planned_day, week_start), id`,
    day,
    weekStart(day)
  );
}

export function getTasksOn(day: string) {
  return db.getAllSync<Task>(
    "SELECT * FROM tasks WHERE planned_day = ? AND completed_at IS NULL AND deleted_at IS NULL ORDER BY id",
    day
  );
}

export function addTask(title: string, day: string | null) {
  db.runSync(
    "INSERT INTO tasks (title, week_start, planned_day) VALUES (?, ?, ?)",
    title,
    weekStart(day ?? undefined),
    day
  );
}

export function updateTask(id: number, title: string, day: string | null) {
  db.runSync("UPDATE tasks SET title = ?, planned_day = ? WHERE id = ?", title, day, id);
}

export function rescheduleTask(id: number, day: string) {
  db.runSync(
    "UPDATE tasks SET planned_day = ?, week_start = ? WHERE id = ?",
    day,
    weekStart(day),
    id
  );
}

export function moveToWeek(id: number) {
  db.runSync(
    "UPDATE tasks SET planned_day = NULL, week_start = ? WHERE id = ?",
    weekStart(),
    id
  );
}

export function toggleTask(task: Task) {
  db.runSync(
    "UPDATE tasks SET completed_at = ? WHERE id = ?",
    task.completed_at ? null : new Date().toISOString(),
    task.id
  );
}

export function deleteTask(id: number) {
  db.runSync("UPDATE tasks SET deleted_at = ? WHERE id = ?", new Date().toISOString(), id);
}

// Scheduled for a later week
export function getUpcomingTasks() {
  return db.getAllSync<Task>(
    `SELECT * FROM tasks
     WHERE completed_at IS NULL AND deleted_at IS NULL AND week_start > ?
     ORDER BY COALESCE(planned_day, week_start), id`,
    weekStart()
  );
}
