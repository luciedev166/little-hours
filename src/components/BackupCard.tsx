import { useState } from "react";
import { Alert, Platform, StyleSheet, View } from "react-native";
import { backupNow, getBackup, hasOpenFiles, isLocked, pickFolder, removeOpenFiles, removePassword, setPassword, useFolder } from "../backup";
import { bold, cardStyle, colors, themed } from "../theme";
import { Art, Pressable, tapeStyle, Text } from "../ui";
import BackupList from "./BackupList";
import PasswordPage from "./PasswordPage";

export default function BackupCard() {
  const [saved, setSaved] = useState(getBackup);
  const [locked, setLocked] = useState(isLocked);
  const [listing, setListing] = useState<string | null>(null); // the folder being looked at
  const [asking, setAsking] = useState(false);

  async function run(task: () => Promise<unknown>) {
    try {
      await task();
      setSaved(getBackup());
      setLocked(isLocked());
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
    Alert.alert("Backups found", "Restore one of them, or keep what is in the app now?", [
      { text: "Cancel", style: "cancel" },
      { text: "Keep what’s here", onPress: keep },
      { text: "Choose a backup", onPress: () => setListing(picked.folder) },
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
    setListing(picked.folder);
  }

  async function newPassword(password: string) {
    await setPassword(password);
    setAsking(false);
    await run(async () => {
      const done = await backupNow();
      const folder = getBackup()?.folder;
      if (!done || !folder || !hasOpenFiles(folder)) return;
      Alert.alert("Remove the older copies?", "The copies made before now have no password, so anyone with this folder can read them. A locked copy was just saved. Removing them includes any you chose to keep.", [
        { text: "Leave them", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: () => run(async () => removeOpenFiles(folder)) },
      ]);
    });
  }

  function askPassword() {
    if (!locked) return setAsking(true);
    Alert.alert("Backup password", "Copies that are already locked keep the password they were made with.", [
      { text: "Cancel", style: "cancel" },
      { text: "Turn off", style: "destructive", onPress: () => run(async () => removePassword()) },
      { text: "Change", onPress: () => setAsking(true) },
    ]);
  }

  const button = (label: string, onPress: () => void) => (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );

  const lockButton = button(locked ? "🔒 Locked with a password" : "Lock with a password", askPassword);
  const pages = (
    <>
      {listing !== null && <BackupList folder={listing} onClose={() => { setListing(null); run(async () => {}); }} />}
      {asking && <PasswordPage create onSubmit={newPassword} onClose={() => setAsking(false)} />}
    </>
  );

  if (Platform.OS === "ios") {
    return (
      <View style={styles.card}>
        <Art name="tape" width={90} style={tapeStyle} />
        <Text style={styles.heading}>Backup</Text>
        <Text style={styles.muted}>Save a copy to a folder in the Files app. Do this often, and always before deleting the app.</Text>
        {button("Back up to a folder", iosBackup)}
        {button("Restore from a folder", iosRestore)}
        {lockButton}
        {pages}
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
          {"1. Tap Choose folder below.\n2. Open Documents on your phone.\n3. Make a new folder named LittleHours and open it.\n4. Tap Use this folder, then Allow.\n\nReinstalled? Pick that same folder, then tap Choose a backup."}
        </Text>
      )}
      {saved && button("Back up now", () => run(backupNow))}
      {saved && button("See backups", () => setListing(saved.folder))}
      {button(saved ? "Change folder" : "Choose folder", choose)}
      {lockButton}
      {pages}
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
