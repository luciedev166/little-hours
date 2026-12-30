import { openDatabaseSync } from "expo-sqlite";
import { today, weekStart } from "./dates";
import { duration, lastDays, sleepMinutes, TARGET_HOURS } from "./records";

// Change these to adjust when reminders appear
const REFLECTION_DAYS = 7;
const DEBT_LIMIT_HOURS = 5;
const NATURE_FROM = 4; // 0 = Monday, 4 = Friday

const db = openDatabaseSync("little-hours.db");

db.execSync(`
  CREATE TABLE IF NOT EXISTS announcements (
    type TEXT NOT NULL,
    period TEXT NOT NULL,
    status TEXT NOT NULL,
    PRIMARY KEY (type, period)
  );
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
`);
db.runSync("INSERT OR IGNORE INTO meta VALUES ('first_use', ?)", today());

export type Announcement = {
  type: "reflection" | "sleep" | "nature";
  period: string;
  message: string;
};

function daysSince(date: string) {
  const noon = (day: string) => new Date(`${day}T12:00:00`).getTime();
  return Math.round((noon(today()) - noon(date)) / 86400000);
}

function dueNow() {
  const due: Announcement[] = [];

  const last =
    db.getFirstSync<{ date: string | null }>(
      "SELECT MAX(date) AS date FROM (SELECT date FROM entries UNION SELECT date FROM days WHERE COALESCE(answer, extra, feeling, learned, improve, physical, mental, goals) IS NOT NULL)"
    )?.date ??
    db.getFirstSync<{ value: string }>("SELECT value FROM meta WHERE key = 'first_use'")!.value;

  if (daysSince(last) >= REFLECTION_DAYS) {
    due.push({
      type: "reflection",
      period: last,
      message: "No reflection in a while. Only if you feel like it.",
    });
  }

  const debt = lastDays(7)
    .map(sleepMinutes)
    .reduce<number>((sum, m) => (m === null ? sum : sum + Math.max(0, TARGET_HOURS * 60 - m)), 0);

  if (debt > DEBT_LIMIT_HOURS * 60) {
    due.push({
      type: "sleep",
      period: weekStart(),
      message: `Estimated sleep debt is ${duration(debt)} over the last 7 days.`,
    });
  }

  const outside = db.getFirstSync(
    "SELECT date FROM days WHERE nature = 1 AND date >= ?",
    weekStart()
  );

  if (!outside && (new Date().getDay() + 6) % 7 >= NATURE_FROM) {
    due.push({
      type: "nature",
      period: weekStart(),
      message: "No time in nature logged this week.",
    });
  }

  return due;
}

export function checkAnnouncements() {
  // Anything that is no longer due becomes resolved
  const due = dueNow();
  const rows = db.getAllSync<{ type: string; period: string; status: string }>(
    "SELECT * FROM announcements"
  );
  const same = (a: { type: string; period: string }, b: { type: string; period: string }) =>
    a.type === b.type && a.period === b.period;

  for (const row of rows) {
    if (row.status === "active" && !due.some((item) => same(item, row))) {
      db.runSync(
        "UPDATE announcements SET status = 'resolved' WHERE type = ? AND period = ?",
        row.type,
        row.period
      );
    }
  }

  const dismissed = rows.filter((row) => row.status === "dismissed");
  const active = due.filter((item) => !dismissed.some((row) => same(item, row)));

  for (const item of active) {
    db.runSync(
      "INSERT OR REPLACE INTO announcements VALUES (?, ?, 'active')",
      item.type,
      item.period
    );
  }
  return active;
}

export function dismiss(item: Announcement) {
  db.runSync(
    "UPDATE announcements SET status = 'dismissed' WHERE type = ? AND period = ?",
    item.type,
    item.period
  );
}
