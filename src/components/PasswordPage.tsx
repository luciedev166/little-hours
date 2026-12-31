import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet } from "react-native";
import { bold, colors, themed } from "../theme";
import { Page, Pressable, Text, TextInput } from "../ui";

const SHORTEST = 10;

// Asks for the backup password, or for a new one twice
export default function PasswordPage({ create, onSubmit, onClose }: { create?: boolean; onSubmit: (password: string) => Promise<void>; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy) return;
    if (create && password.length < SHORTEST) return setNote(`Use at least ${SHORTEST} characters. A few random words work well.`);
    if (create && password !== again) return setNote("The two passwords aren’t the same.");
    if (!password) return setNote("Type the password first.");
    setBusy(true);
    setNote("This can take a little while…");
    try {
      await onSubmit(password);
    } catch (error) {
      setNote(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  const field = (value: string, change: (text: string) => void, hint: string) => (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={(text) => { change(text); setNote(""); }}
      placeholder={hint}
      placeholderTextColor={colors.muted}
      secureTextEntry
      autoCapitalize="none"
      autoCorrect={false}
      editable={!busy}
    />
  );

  return (
    <Modal visible animationType="slide" onRequestClose={() => { if (!busy) onClose(); }}>
      <Page>
        <KeyboardAvoidingView style={styles.fill} behavior="padding">
          <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
            <Pressable onPress={onClose} disabled={busy} hitSlop={12}>
              <Text style={styles.back}>‹ Back</Text>
            </Pressable>
            <Text style={styles.title}>{create ? "Choose a backup password" : "Backup password"}</Text>
            <Text style={styles.text}>
              {create
                ? "This is so only you can open the journals, entries and records in your backups, even if someone else finds the files.\n\nNew backups and their photos will be locked with it. You only need it to restore on another phone or after reinstalling.\n\nWrite it down somewhere safe. If you forget it, nobody can open these backups, not even the app."
                : "This backup is locked. Type the password it was made with."}
            </Text>
            {field(password, setPassword, "Password")}
            {create && field(again, setAgain, "Same password again")}
            {!!note && <Text style={styles.text}>{note}</Text>}
            <Pressable style={styles.button} onPress={submit} disabled={busy}>
              <Text style={styles.white}>{create ? "Lock my backups" : "Restore"}</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </Page>
    </Modal>
  );
}

const styles = themed(() => StyleSheet.create({
  fill: { flex: 1 },
  screen: { padding: 24, paddingTop: Platform.OS === "ios" ? 64 : 48, gap: 16 },
  back: { fontSize: 18, color: colors.accent },
  title: { fontFamily: bold, fontSize: 20, color: colors.text },
  text: { color: colors.text, lineHeight: 22 },
  input: { backgroundColor: colors.soft, borderRadius: 14, padding: 12, color: colors.text },
  button: { backgroundColor: colors.accent, borderRadius: 14, padding: 12, alignItems: "center" },
  white: { color: colors.card },
}));
