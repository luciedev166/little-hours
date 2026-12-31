import { scryptAsync } from "@noble/hashes/scrypt.js";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { aesDecryptAsync, AESEncryptionKey, aesEncryptAsync, AESSealedData, getRandomBytesAsync } from "expo-crypto";
import * as SecureStore from "expo-secure-store";

// How locked backups work:
// a random key locks the files, and the password locks that key. The locked key sits at the start
// of every backup, so the password alone opens it on a new phone. Changing the password keeps the
// same key, so photos that are already backed up stay readable.
//
// Start of a backup: "LHB1", cost (1 byte), vault id (4), salt (16), locked key (12 + 32 + 16)
const MAGIC = [0x4c, 0x48, 0x42, 0x31];
const PLAIN = 25; // the part before the locked key
const HEADER = PLAIN + 60;
const COST = 15; // scrypt N = 2^15. Higher is safer but slower.
export const EXTRA = 28; // bytes that locking adds to a file

export type Vault = { key: Uint8Array; header: Uint8Array };

const text = (value: string) => new TextEncoder().encode(value);

function join(...parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

async function lock(data: Uint8Array, key: Uint8Array, label: Uint8Array) {
  const sealed = await aesEncryptAsync(data, await AESEncryptionKey.import(key), { additionalData: label });
  return sealed.combined();
}

// Fails if the key is wrong or anything was changed
async function unlock(data: Uint8Array, key: Uint8Array, label: Uint8Array) {
  return aesDecryptAsync(AESSealedData.fromCombined(data), await AESEncryptionKey.import(key), { additionalData: label });
}

// Slow on purpose, so passwords are hard to guess. Short pauses keep the app responsive,
// but each one costs time, so there are only a few (asyncTick).
const keyFrom = (password: string, salt: Uint8Array, cost: number) =>
  scryptAsync(password.normalize("NFKC"), salt, { N: 2 ** cost, r: 8, p: 1, dkLen: 32, asyncTick: 250 });

// Give the vault in use to change its password
export async function makeVault(password: string, old: Vault | null): Promise<Vault> {
  const key = old?.key ?? (await getRandomBytesAsync(32));
  const id = old?.header.slice(5, 9) ?? (await getRandomBytesAsync(4));
  const salt = await getRandomBytesAsync(16);
  const start = join(new Uint8Array([...MAGIC, COST]), id, salt);
  return { key, header: join(start, await lock(key, await keyFrom(password, salt, COST), start)) };
}

export async function openVault(backup: Uint8Array, password: string): Promise<Vault> {
  const header = backup.slice(0, HEADER);
  const cost = header[4];
  if (header.length < HEADER || MAGIC.some((byte, i) => header[i] !== byte) || cost < 10 || cost > 17)
    throw new Error("This file isn’t a Little Hours backup, or it is damaged.");
  const start = header.slice(0, PLAIN);
  const passwordKey = await keyFrom(password, header.slice(9, PLAIN), cost);
  try {
    return { key: await unlock(header.slice(PLAIN), passwordKey, start), header };
  } catch {
    throw new Error("That password doesn’t open this backup.");
  }
}

export const vaultId = (vault: Vault) => bytesToHex(vault.header.slice(5, 9));
export const sameVault = (backup: Uint8Array, vault: Vault) => bytesToHex(backup.slice(0, HEADER)) === bytesToHex(vault.header);

export const lockBackup = async (data: Uint8Array, vault: Vault) => join(vault.header, await lock(data, vault.key, vault.header));
export const unlockBackup = (backup: Uint8Array, vault: Vault) => unlock(backup.slice(HEADER), vault.key, vault.header);
export const lockPhoto = (data: Uint8Array, name: string, vault: Vault) => lock(data, vault.key, text(name));
export const unlockPhoto = (data: Uint8Array, name: string, vault: Vault) => unlock(data, vault.key, text(name));

// Kept in the phone's own secure storage, so backups can run without asking for the password
const STORED = "backup-vault";

export async function getVault(): Promise<Vault | null> {
  const saved = await SecureStore.getItemAsync(STORED);
  if (!saved) return null;
  const [key, header] = saved.split(".").map(hexToBytes);
  return { key, header };
}

export const saveVault = (vault: Vault) => SecureStore.setItemAsync(STORED, `${bytesToHex(vault.key)}.${bytesToHex(vault.header)}`);
