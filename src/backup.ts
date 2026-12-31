import { Directory, File, Paths } from "expo-file-system";
import { backupDatabaseSync, deserializeDatabaseSync, openDatabaseSync } from "expo-sqlite";
import { today } from "./dates";
import "./db"; // these two create the tables first
import "./entries";
import { EXTRA, getVault, lockBackup, lockPhoto, makeVault, openVault, sameVault, saveVault, unlockBackup, unlockPhoto, Vault, vaultId } from "./vault";

const db = openDatabaseSync("little-hours.db");
// Kept outside the database, so restoring doesn't overwrite it
const settings = new File(Paths.document, "backup.json");
type Settings = { folder: string; id: number; last?: string; locked?: boolean };

// How many days of backups stay in the folder. The ones you choose to keep always stay.
const DAYS = 14;
const LOCKED_DAYS = 5;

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
    .filter((file) => /^lh-\d.*\.(db|lhb)$/.test(nameOf(file)))
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b))); // oldest first

function getSettings(): Settings | null {
  try {
    return JSON.parse(settings.textSync());
  } catch {
    return null;
  }
}

export function getBackup(): Settings | null {
  try {
    const saved = getSettings()!;
    new Directory(saved.folder).list(); // fails if we no longer have access
    return saved;
  } catch {
    return null;
  }
}

export const isLocked = () => !!getSettings()?.locked;

function setLocked(locked: boolean) {
  settings.writeSync(JSON.stringify({ folder: "", id: Date.now(), ...getSettings(), locked }));
}

// The key stays the same when the password changes or is turned on again
export async function setPassword(password: string) {
  await saveVault(await makeVault(password, await getVault()));
  setLocked(true);
}
export const removePassword = () => setLocked(false);

// Backups you chose to keep are listed in a small file next to them, so the list survives a reinstall
const keepLists = (folder: string) =>
  filesIn(folder)
    .filter((file) => /^lh-keep-\d+\.json$/.test(nameOf(file)))
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));

function getKept(folder: string): string[] {
  const latest = keepLists(folder).pop();
  return latest ? JSON.parse(latest.textSync()) : [];
}

export function setKept(folder: string, name: string, keep: boolean) {
  const old = keepLists(folder);
  const names = getKept(folder).filter((other) => other !== name);
  // Write the new list before removing the old one
  new Directory(folder)
    .createFile(`lh-keep-${Date.now()}.json`, "application/octet-stream")
    .writeSync(JSON.stringify(keep ? [...names, name] : names));
  old.forEach((file) => file.delete());
}

export type Backup = { name: string; made: Date; locked: boolean; kept: boolean };

// Newest first
export function listBackups(folder: string): Backup[] {
  const kept = getKept(folder);
  return backupsIn(folder)
    .map((file) => {
      const name = nameOf(file);
      return { name, made: new Date(Number(/-(\d+)\.\w+$/.exec(name)?.[1])), locked: name.endsWith(".lhb"), kept: kept.includes(name) };
    })
    .sort((a, b) => b.made.getTime() - a.made.getTime());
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
  settings.writeSync(JSON.stringify({ folder, id: Date.now(), locked: isLocked() }));
}

// True if a new copy was saved
export async function backupNow() {
  const saved = getBackup();
  // Never save an empty app, so a fresh install can't hide a real backup
  const row = db.getFirstSync<{ n: number }>(
    "SELECT (SELECT COUNT(*) FROM tasks) + (SELECT COUNT(*) FROM entries) + (SELECT COUNT(*) FROM days) + (SELECT COUNT(*) FROM drafts) AS n"
  );
  if (!saved || !row?.n || running) return false;
  running = true;
  try {
    const vault = saved.locked ? await getVault() : null;
    // Never fall back to an open copy when a password was asked for
    if (saved.locked && !vault) throw new Error("This phone no longer has the backup key. Set the password again.");
    const folder = new Directory(saved.folder);
    const there = new Map(filesIn(saved.folder).map((file) => [nameOf(file), file]));

    // Photos first, so the database never points to a photo that isn't saved
    for (const item of new Directory(Paths.document).list()) {
      if (!(item instanceof File) || !item.name.startsWith("journal-")) continue;
      const name = vault ? `${item.name}.${vaultId(vault)}.lhe` : item.name;
      const old = there.get(name);
      if (old && old.size === item.size + (vault ? EXTRA : 0)) continue;
      old?.delete();
      const bytes = await item.bytes();
      await folder.createFile(name, "application/octet-stream").write(vault ? await lockPhoto(bytes, item.name, vault) : bytes);
    }

    // Write the new copy before removing any older one
    const data = db.serializeSync();
    const type = vault ? "lhb" : "db";
    await folder
      .createFile(`lh-${today()}-${saved.id}-${Date.now()}.${type}`, "application/octet-stream")
      .write(vault ? await lockBackup(data, vault) : data);

    // Keep the latest copy of each of the last days, and the ones you chose
    const kept = getKept(saved.folder);
    const mine = backupsIn(saved.folder).filter((file) => {
      const name = nameOf(file);
      return name.includes(`-${saved.id}-`) && name.endsWith(`.${type}`) && !kept.includes(name);
    });
    const days = new Set<string>();
    for (const file of mine.reverse()) {
      const day = nameOf(file).slice(3, 13);
      if (days.has(day) || days.size >= (vault ? LOCKED_DAYS : DAYS)) file.delete();
      else days.add(day);
    }

    settings.writeSync(JSON.stringify({ ...saved, last: new Date().toLocaleString() }));
    return true;
  } finally {
    running = false;
  }
}

// Copies from before there was a password
const openFiles = (folder: string) =>
  filesIn(folder).filter((file) => /^lh-\d.*\.db$/.test(nameOf(file)) || (nameOf(file).startsWith("journal-") && !nameOf(file).endsWith(".lhe")));
export const hasOpenFiles = (folder: string) => openFiles(folder).length > 0;
export const removeOpenFiles = (folder: string) => openFiles(folder).forEach((file) => file.delete());

export const NEEDS_PASSWORD = "needs password";

// Returns how many photos could not be brought back
export async function restore(folder: string, name: string, password?: string) {
  running = true; // don't back up halfway through
  try {
    const files = filesIn(folder);
    const file = files.find((item) => nameOf(item) === name);
    if (!file) throw new Error("That backup is no longer in the folder.");
    let data: Uint8Array = await file.bytes();

    let vault: Vault | null = null;
    if (name.endsWith(".lhb")) {
      const mine = await getVault();
      if (password !== undefined) vault = await openVault(data, password);
      else if (mine && sameVault(data, mine)) vault = mine;
      else throw new Error(NEEDS_PASSWORD);
      try {
        data = await unlockBackup(data, vault);
      } catch {
        throw new Error("This backup is damaged. Try another one.");
      }
    }

    // Open it before touching anything in the app
    const source = deserializeDatabaseSync(data);
    let missing = 0;
    try {
      source.getFirstSync("SELECT COUNT(*) FROM tasks");
      const ending = vault && `.${vaultId(vault)}.lhe`;
      for (const item of files) {
        const full = nameOf(item);
        if (!full.startsWith("journal-") || (ending ? !full.endsWith(ending) : full.endsWith(".lhe"))) continue;
        const photo = ending ? full.slice(0, -ending.length) : full;
        try {
          const bytes = await item.bytes();
          await new File(Paths.document, photo).write(vault ? await unlockPhoto(bytes, photo, vault) : bytes);
        } catch {
          missing++; // one damaged photo shouldn't stop the rest
        }
      }
      backupDatabaseSync({ sourceDatabase: source, destDatabase: db });
    } finally {
      source.closeSync();
    }

    useFolder(folder);
    // Carry on with the same password, also on a new phone
    if (vault) {
      await saveVault(vault);
      setLocked(true);
    }
    version++;
    listeners.forEach((listener) => listener());
    return missing;
  } finally {
    running = false;
  }
}
