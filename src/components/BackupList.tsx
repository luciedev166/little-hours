import { useState } from "react";
import { Alert, Modal, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Backup, listBackups, NEEDS_PASSWORD, restore, setKept } from "../backup";
import { bold, cardStyle, colors, themed } from "../theme";
import { Page, Pressable, Text } from "../ui";
import PasswordPage from "./PasswordPage";

// Every backup in a folder: choose which ones to keep, and which one to restore
export default function BackupList({ folder, onClose }: { folder: string; onClose: () => void }) {
  const [backups, setBackups] = useState(() => read(folder));
  const [asking, setAsking] = useState<string | null>(null); // the backup that needs a password
  const [busy, setBusy] = useState(false);

  async function bringBack(name: string, password?: string) {
    const missing = await restore(folder, name, password);
    onClose();
    Alert.alert("Welcome back ♡", missing ? `Everything is restored except ${missing} photo${missing === 1 ? "" : "s"} that couldn’t be read.` : "Everything is restored.");
  }

  function confirm({ name }: Backup) {
    Alert.alert("Restore this backup?", "It replaces what is in the app now.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Restore",
        onPress: async () => {
          setBusy(true);
          try {
            await bringBack(name);
          } catch (error) {
            if (error instanceof Error && error.message === NEEDS_PASSWORD) setAsking(name);
            else Alert.alert("Restore didn’t work", String(error));
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  }

  function toggleKeep({ name, kept }: Backup) {
    try {
      setKept(folder, name, !kept);
      setBackups(read(folder));
    } catch (error) {
      Alert.alert("Couldn’t change that", String(error));
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={() => { if (!busy) onClose(); }}>
      <Page>
        <ScrollView contentContainerStyle={styles.screen}>
          <Pressable onPress={onClose} disabled={busy} hitSlop={12}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>
          <Text style={styles.title}>Your backups</Text>
          <Text style={styles.muted}>Each one holds everything. Older ones are cleared as new ones are saved, except those you keep.</Text>
          {backups.length === 0 && <Text style={styles.muted}>No backups here yet.</Text>}
          {backups.map((backup) => (
            <View key={backup.name} style={styles.card}>
              <Text style={styles.date}>{backup.made.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</Text>
              <Text style={styles.muted}>{backup.locked ? "🔒 Locked with a password" : "No password"}</Text>
              <View style={styles.row}>
                <Pressable style={[styles.chip, backup.kept && styles.filled]} disabled={busy} onPress={() => toggleKeep(backup)} accessibilityState={{ selected: backup.kept }}>
                  <Text style={backup.kept ? styles.white : styles.link}>{backup.kept ? "♥ Kept" : "♡ Keep"}</Text>
                </Pressable>
                <Pressable style={styles.chip} disabled={busy} onPress={() => confirm(backup)}>
                  <Text style={styles.link}>Restore</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      </Page>
      {asking !== null && <PasswordPage onSubmit={(password) => bringBack(asking, password)} onClose={() => setAsking(null)} />}
    </Modal>
  );
}

function read(folder: string) {
  try {
    return listBackups(folder);
  } catch {
    return [];
  }
}

const styles = themed(() => StyleSheet.create({
  screen: { padding: 24, paddingTop: Platform.OS === "ios" ? 64 : 48, gap: 16 },
  back: { fontSize: 18, color: colors.accent },
  title: { fontFamily: bold, fontSize: 20, color: colors.text },
  muted: { color: colors.muted },
  card: { ...cardStyle, padding: 14, gap: 6 },
  date: { fontFamily: bold, fontSize: 16, color: colors.text },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  chip: { borderRadius: 12, borderWidth: 1, borderColor: colors.marked, paddingVertical: 8, paddingHorizontal: 14 },
  filled: { backgroundColor: colors.accent, borderColor: colors.accent },
  link: { color: colors.accent },
  white: { color: colors.card },
}));
