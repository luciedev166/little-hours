import { openDatabaseSync } from "expo-sqlite";
import { Palette, PALETTES } from "./palettes";

const db = openDatabaseSync("little-hours.db");
db.execSync("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)");

const saved = (key: string) => db.getFirstSync<{ value: string }>("SELECT value FROM settings WHERE key = ?", key)?.value;

export let isDark = saved("theme") === "dark";
const last = saved("palette");
export let palette: Palette = last && last in PALETTES ? (last as Palette) : "blue";
const current = () => PALETTES[palette][isDark ? "night" : "light"];
export const colors = { ...current() };

const listeners = new Set<() => void>();
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
// Names the colours in use, such as "sage-dark"
export const getTheme = () => `${palette}-${isDark ? "dark" : "light"}`;

export function toggleTheme() {
  isDark = !isDark;
  repaint();
}

export function setPalette(next: Palette) {
  palette = next;
  repaint();
}

function repaint() {
  Object.assign(colors, current());
  Object.assign(cardStyle, { backgroundColor: colors.card, borderColor: colors.marked, boxShadow: shadow() });
  db.runSync("INSERT OR REPLACE INTO settings VALUES ('theme', ?)", isDark ? "dark" : "light");
  db.runSync("INSERT OR REPLACE INTO settings VALUES ('palette', ?)", palette);
  listeners.forEach((listener) => listener());
}

// Builds a stylesheet once for each theme, when it is first used
export function themed<T extends object>(make: () => T): T {
  const cache: Record<string, T> = {};
  return new Proxy({} as T, {
    get: (_, key) => (cache[getTheme()] ??= make())[key as keyof T],
  });
}

export const font = "ZenMaruGothic_500Medium";
export const bold = "ZenMaruGothic_700Bold";

// A warm, soft shadow by day and a deeper one at night
function shadow() {
  return isDark ? "0px 6px 18px rgba(5, 8, 20, 0.45)" : "0px 6px 18px rgba(160, 112, 70, 0.18)";
}

export const cardStyle = {
  flexGrow: 1, // fills its spot in the bento layout
  backgroundColor: colors.card,
  borderRadius: 12,
  borderWidth: 1.5,
  borderColor: colors.marked,
  padding: 18,
  boxShadow: shadow(),
};
