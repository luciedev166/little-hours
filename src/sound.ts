import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { openDatabaseSync } from "expo-sqlite";
import { AppState } from "react-native";

const db = openDatabaseSync("little-hours.db");
db.execSync("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)");

type Setting = "music" | "sounds";
export const isOn = (key: Setting) =>
  db.getFirstSync<{ value: string }>("SELECT value FROM settings WHERE key = ?", key)?.value !== "off";

const effects = {
  tap: createAudioPlayer(require("../assets/sounds/tap.wav")),
  done: createAudioPlayer(require("../assets/sounds/done.wav")),
};
export type Sound = keyof typeof effects;

// music.mp3 is not on GitHub, so the app also has to work without it
// @ts-ignore: Metro adds require.context
const files = require.context("../assets/sounds", false, /sb_hymn\.mp3$/);
const music = files.keys().length ? createAudioPlayer(files(files.keys()[0])) : null;
if (music) {
  music.loop = true;
  music.volume = 0.6;
}

export function play(name: Sound) {
  if (!isOn("sounds")) return;
  const player = effects[name];
  player.seekTo(0).then(() => player.play()).catch(console.warn);
}

function syncMusic() {
  if (isOn("music") && AppState.currentState === "active") music?.play();
  else music?.pause();
}

export function setOn(key: Setting, on: boolean) {
  db.runSync("INSERT OR REPLACE INTO settings VALUES (?, ?)", key, on ? "on" : "off");
  syncMusic();
}

export function startAudio() {
  // Plays even when the phone is on silent or vibrate. Switches are on the Me screen.
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" })
    .then(syncMusic)
    .catch(console.warn);
  const listener = AppState.addEventListener("change", syncMusic);
  return () => listener.remove();
}
