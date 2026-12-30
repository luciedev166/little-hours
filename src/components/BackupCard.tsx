import { useState } from "react";
import { Alert, Platform, StyleSheet, View } from "react-native";
import { backupNow, getBackup, pickFolder, restore, useFolder } from "../backup";
import { bold, cardStyle, colors, themed } from "../theme";
import { Art, Pressable, tapeStyle, Text } from "../ui";

export default function BackupCard() {
  const [saved, setSaved] = useState(getBackup);

  async function run(task: () => Promise<unknown>) {
    try {
      await task();
      setSaved(getBackup());
    } catch (error) {
      Alert.alert("Backup didn’t work", String(error));
    }
  }

  async function choose() {
    let picked: Awaited<ReturnType<typeof pickFolder>>;
    try {
      picked = await pickFolder();
    } catch {
      return; // cancelled
    }
    const keep = () => run(async () => { useFolder(picked.folder); await backupNow(); });
    if (!picked.found) return keep();
    Alert.alert("Backup found", "Restoring replaces what is in the app now.", [
      { text: "Cancel", style: "cancel" },
      { text: "Keep what’s here", onPress: keep },
      { text: "Restore", onPress: () => run(() => restore(picked.folder)) },
    ]);
  }

  async function iosBackup() {
    let picked: Awaited<ReturnType<typeof pickFolder>>;
    try {
      picked = await pickFolder();
    } catch {
      return; // cancelled
    }
    await run(async () => {
      useFolder(picked.folder);
      await backupNow();
      Alert.alert(getBackup()?.last ? "Backup saved ♡" : "Nothing to back up yet");
    });
  }

  async function iosRestore() {
    let picked: Awaited<ReturnType<typeof pickFolder>>;
    try {
      picked = await pickFolder();
    } catch {
      return;
    }
    if (!picked.found) return Alert.alert("No backup in that folder");
    Alert.alert("Restore this backup?", "It replaces what is in the app now.", [
      { text: "Cancel", style: "cancel" },
      { text: "Restore", onPress: () => run(() => restore(picked.folder)) },
    ]);
  }

  const button = (label: string, onPress: () => void) => (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );

  if (Platform.OS === "ios") {
    return (
      <View style={styles.card}>
        <Art name="tape" width={90} style={tapeStyle} />
        <Text style={styles.heading}>Backup</Text>
        <Text style={styles.muted}>Save a copy to a folder in the Files app. Do this often, and always before deleting the app.</Text>
        {button("Back up to a folder", iosBackup)}
        {button("Restore from a folder", iosRestore)}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Art name="tape" width={90} style={tapeStyle} />
      <Text style={styles.heading}>Backup</Text>
      <Text style={styles.muted}>
        {saved
          ? `Saves when you leave the app.\nLast saved: ${saved.last ?? "not yet"}`
          : "Keep a copy that stays even if you delete the app."}
      </Text>
      {!saved && (
        <Text style={styles.muted}>
          {"1. Tap Choose folder below.\n2. Open Documents on your phone.\n3. Make a new folder named LittleHours and open it.\n4. Tap Use this folder, then Allow.\n\nReinstalled? Pick that same folder, then tap Restore."}
        </Text>
      )}
      {saved && button("Back up now", () => run(backupNow))}
      {button(saved ? "Restore or change folder" : "Choose folder", choose)}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  card: { ...cardStyle, gap: 10 },
  heading: { fontFamily: bold, fontSize: 20, color: colors.text },
  muted: { color: colors.muted },
  button: { borderWidth: 1, borderColor: colors.marked, borderRadius: 14, padding: 10, alignItems: "center" },
  link: { color: colors.accent },
}));
