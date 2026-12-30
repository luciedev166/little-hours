import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import PinnedNote from "../modules/pinned-note";
import { checkAnnouncements } from "./announcements";
import { today, toDay } from "./dates";
import { getExpiredTasks, getTasksOn, getTodayTasks } from "./db";
import { getDay } from "./records";

const ID = "little-hours";
const CHANNEL = "planner";
let asked = false;

// Keep it quiet: no banner or sound
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function updatePinned() {
  if (Platform.OS !== "android") return;
  let hasChannel = true;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Today’s list",
      importance: Notifications.AndroidImportance.LOW,
    });
  } catch {
    hasChannel = false; // some Expo Go versions fail here
  }

  // Asking briefly leaves and re-enters the app, so only ask once
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted" && !asked) {
    asked = true;
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  if (status !== "granted") return;

  const todo = getTodayTasks().filter((task) => !task.completed_at);
  const expired = getExpiredTasks().length;
  const day = getDay(today());

  const missing: string[] = [];
  if (!day.bed || !day.wake) missing.push("sleep");
  if (day.nature === null) missing.push("nature");

  const lines = todo.map((task) => `• ${task.title}`);
  if (expired) lines.push(`Expired tasks: ${expired}`);
  if (missing.length) lines.push(`Not logged today: ${missing.join(", ")}`);
  lines.push(...checkAnnouncements().map((item) => item.message));

  const title = todo.length ? `Little Hours · ${todo.length} to do` : "Little Hours · All done";
  const body = lines.join("\n") || "Everything is logged.";

  // The installed app uses our Kotlin version, which comes back after a swipe
  if (PinnedNote) {
    // Also hand over tomorrow's note, so it can switch at midnight with the app closed
    const date = new Date();
    date.setDate(date.getDate() + 1);
    const tomorrow = toDay(date);
    const next = getTasksOn(tomorrow);
    const late = getExpiredTasks(tomorrow).length;
    const nextLines = next.map((task) => `• ${task.title}`);
    if (late) nextLines.push(`Expired tasks: ${late}`);
    nextLines.push("Not logged today: sleep, nature");
    const nextTitle = next.length ? `Little Hours · ${next.length} to do` : "Little Hours · All done";
    return PinnedNote.show(title, body, nextTitle, nextLines.join("\n"));
  }

  await Notifications.scheduleNotificationAsync({
    identifier: ID, // the same id replaces the old one
    content: {
      title,
      body,
      sticky: true,
      autoDismiss: false,
    },
    trigger: hasChannel ? { channelId: CHANNEL } : null,
  });
}
