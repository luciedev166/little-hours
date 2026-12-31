import { openDatabaseSync } from "expo-sqlite";

const light = {
  background: "#F9F8F3", // planner paper
  line: "#DCE7F3",       // grid lines
  card: "#FDFCF9",       // milk white
  soft: "#E9F0F8",
  accent: "#5F7FA8",     // dusty blue
  marked: "#B7CCE6",     // days with something recorded
  butter: "#FFF3D1",
  text: "#44516B",
  muted: "#66738C",
};

const night: typeof light = {
  background: "#1C2338",
  line: "#2A3452",
  card: "#242D47",
  soft: "#2E3956",
  accent: "#9DB8DE",
  marked: "#46597F",
  butter: "#4A4330",
  text: "#F3EEDF",
  muted: "#AEB8CF",
};

const db = openDatabaseSync("little-hours.db");
db.execSync("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)");

export let isDark = db.getFirstSync<{ value: string }>("SELECT value FROM settings WHERE key = 'theme'")?.value === "dark";
export const colors = { ...(isDark ? night : light) };

const listeners = new Set<() => void>();
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const getDark = () => isDark;

export function toggleTheme() {
  isDark = !isDark;
  Object.assign(colors, isDark ? night : light);
  Object.assign(cardStyle, { backgroundColor: colors.card, borderColor: colors.marked, boxShadow: shadow() });
  db.runSync("INSERT OR REPLACE INTO settings VALUES ('theme', ?)", isDark ? "dark" : "light");
  listeners.forEach((listener) => listener());
}

// Builds a stylesheet once for each theme, when it is first used
export function themed<T extends object>(make: () => T): T {
  const cache: { light?: T; dark?: T } = {};
  return new Proxy({} as T, {
    get: (_, key) => (cache[isDark ? "dark" : "light"] ??= make())[key as keyof T],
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
