import { Directory, File, Paths } from "expo-file-system";
import { backupDatabaseSync, deserializeDatabaseSync, openDatabaseSync } from "expo-sqlite";
import { today } from "./dates";
import "./db"; // these two create the tables first
import "./entries";

const db = openDatabaseSync("little-hours.db");
// Kept outside the database, so restoring doesn't overwrite it
const settings = new File(Paths.document, "backup.json");
type Settings = { folder: string; id: number; last?: string };

// Lets the app redraw after a restore
let version = 0;
const listeners = new Set<() => void>();
export const getVersion = () => version;
export const subscribeRestore = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

const nameOf = (file: File) => decodeURIComponent(file.uri).split("/").pop()!;
const filesIn = (folder: string) =>
  new Directory(folder).list().filter((item): item is File => item instanceof File);
const backupsIn = (folder: string) =>
  filesIn(folder)
    .filter((file) => /^lh-.*\.db$/.test(nameOf(file)))
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b))); // oldest first

export function getBackup(): Settings | null {
  try {
    const saved: Settings = JSON.parse(settings.textSync());
    new Directory(saved.folder).list(); // fails if we no longer have access
    return saved;
  } catch {
    return null;
  }
}

let running = false;

export async function pickFolder() {
  // The picker leaves the app, which must not save over what you're about to restore
  running = true;
  try {
    const folder = (await Directory.pickDirectoryAsync()).uri;
    return { folder, found: backupsIn(folder).length > 0 };
  } finally {
    running = false;
  }
}

export function useFolder(folder: string) {
  settings.writeSync(JSON.stringify({ folder, id: Date.now() }));
}

export async function backupNow() {
  const saved = getBackup();
  // Never save an empty app, so a fresh install can't hide a real backup
  const row = db.getFirstSync<{ n: number }>(
    "SELECT (SELECT COUNT(*) FROM tasks) + (SELECT COUNT(*) FROM entries) + (SELECT COUNT(*) FROM days) + (SELECT COUNT(*) FROM drafts) AS n"
  );
  if (!saved || !row?.n || running) return;
  running = true;
  try {
    const folder = new Directory(saved.folder);
    const there = new Map(filesIn(saved.folder).map((file) => [nameOf(file), file]));

    // Photos first, so the database never points to a photo that isn't saved
    for (const item of new Directory(Paths.document).list()) {
      if (!(item instanceof File) || !item.name.startsWith("journal-")) continue;
      const old = there.get(item.name);
      if (old && old.size === item.size) continue;
      old?.delete();
      await folder.createFile(item.name, "application/octet-stream").write(await item.bytes());
    }

    // Write the new copy before removing any older one
    await folder
      .createFile(`lh-${today()}-${saved.id}-${Date.now()}.db`, "application/octet-stream")
      .write(db.serializeSync());

    // Keep the latest copy of each of the last 14 days
    const mine = backupsIn(saved.folder).filter((file) => nameOf(file).includes(`-${saved.id}-`));
    const days = new Set<string>();
    for (const file of mine.reverse()) {
      const day = nameOf(file).slice(3, 13);
      if (days.has(day) || days.size >= 14) file.delete();
      else days.add(day);
    }

    settings.writeSync(JSON.stringify({ ...saved, last: new Date().toLocaleString() }));
  } finally {
    running = false;
  }
}

export async function restore(folder: string) {
  const backups = backupsIn(folder);
  const source = deserializeDatabaseSync(await backups[backups.length - 1].bytes());
  for (const file of filesIn(folder)) {
    if (nameOf(file).startsWith("journal-")) await new File(Paths.document, nameOf(file)).write(await file.bytes());
  }
  backupDatabaseSync({ sourceDatabase: source, destDatabase: db });
  source.closeSync();
  useFolder(folder);
  version++;
  listeners.forEach((listener) => listener());
}
