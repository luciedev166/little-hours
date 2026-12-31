import { useEffect, useState } from "react";
import { Platform, Alert, KeyboardAvoidingView, Modal, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { deleteDraft, deleteEntry, draftKey, getDraft, saveDraft, Entry, RATINGS, saveEntry } from "../entries";
import { addPhoto, getPhotos, movePhotos, removeEntryPhotos } from "../records";
import { bold, colors, themed } from "../theme";
import { Page, SNUG, Text, TextInput, Pressable } from "../ui";
import Face from "./Face";
import JournalPhotos from "./JournalPhotos";

// The full-screen writing page for both reflections and journal entries
export default function Writer({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const { fontScale } = useWindowDimensions();
  const key = draftKey(entry);
  const [stored] = useState(() => getDraft(key));
  const original = stored?.entry ?? entry;
  const [draft, setDraft] = useState(stored?.draft ?? entry);
  // New entries hold photos under a temporary id until saved
  const [photoId] = useState(() => stored?.photoId ?? (entry.id || -Date.now()));
  const [photos, setPhotos] = useState(() => getPhotos(entry.date, photoId));
  const journal = entry.kind === "journal";
  const set = (changes: Partial<Entry>) => setDraft((old) => ({ ...old, ...changes }));

  const changed = JSON.stringify(draft) !== JSON.stringify(original) || (!entry.id && photos.length > 0);

  useEffect(() => {
    if (changed) saveDraft({ entry: original, draft, photoId });
    else deleteDraft(key);
  }, [draft, photos]);

  function save() {
    const empty = !draft.body.trim() && !(journal && (draft.title.trim() || photos.length || RATINGS.some((k) => draft[k])));
    if (empty) return Alert.alert("Nothing to save yet");
    const id = saveEntry(draft);
    movePhotos(photoId, id);
    deleteDraft(key);
    onClose();
  }

  function discard() {
    if (!entry.id) removeEntryPhotos(photoId);
    deleteDraft(key);
    onClose();
  }

  function back() {
    if (!changed) return discard();
    Alert.alert("Keep this draft?", undefined, [
      { text: "Discard", style: "destructive", onPress: discard },
      { text: "Keep writing", style: "cancel" },
      { text: "Keep draft", onPress: onClose },
    ]);
  }

  function remove() {
    Alert.alert("Delete this entry?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => { removeEntryPhotos(entry.id); deleteEntry(entry.id); deleteDraft(key); onClose(); } },
    ]);
  }

  const field = (label: string, key: "title" | "time") => (
    <View style={styles.field}>
      <Text style={styles.muted}>{label}</Text>
      <TextInput style={styles.line} value={draft[key]} onChangeText={(text) => set({ [key]: text })} />
    </View>
  );

  return (
    <Modal visible animationType="slide" onRequestClose={back}>
      <Page>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
          <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
            <View style={styles.bar}>
              <Pressable onPress={back} hitSlop={12}><Text style={styles.back}>‹ Back</Text></Pressable>
              <Pressable onPress={save} style={styles.save}><Text style={styles.white}>Save</Text></Pressable>
            </View>
            <Text style={styles.question}>{journal ? "Tell me about your day" : draft.title}</Text>
            {journal && field("Subject", "title")}
            {journal && field("Time", "time")}
            <TextInput style={styles.body} value={draft.body} onChangeText={(body) => set({ body })} placeholder="Take your time…" placeholderTextColor={colors.muted} multiline />
            {journal && (
              <>
                <JournalPhotos date={entry.date} source="journal" entryId={photoId} photos={photos} onChange={() => setPhotos(getPhotos(entry.date, photoId))} />
                {RATINGS.map((key) => (
                  <View key={key} style={styles.rating}>
                    <Text maxFontSizeMultiplier={SNUG} style={[styles.label, { width: 70 * Math.min(fontScale, SNUG) }]}>{key[0].toUpperCase() + key.slice(1)}</Text>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Pressable key={n} style={styles.face} onPress={() => set({ [key]: draft[key] === n ? null : n })}>
                        <Face value={n} size={draft[key] === n ? 40 : 32} faded={draft[key] !== null && draft[key] !== n} />
                        <Text style={styles.muted}>{n}</Text>
                      </Pressable>
                    ))}
                  </View>
                ))}
              </>
            )}
            {!!entry.id && <Pressable onPress={remove}><Text style={[styles.muted, { textAlign: "center" }]}>Delete entry</Text></Pressable>}
          </ScrollView>
        </KeyboardAvoidingView>
      </Page>
    </Modal>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: { padding: 24, paddingTop: Platform.OS === "ios" ? 64 : 48, gap: 18 },
  bar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  back: { fontSize: 18, color: colors.accent },
  save: { backgroundColor: colors.accent, borderRadius: 20, paddingHorizontal: 22, paddingVertical: 9 },
  white: { color: colors.card },
  question: { fontFamily: bold, fontSize: 20, color: colors.text, lineHeight: 30 },
  field: { flexDirection: "row", alignItems: "center", gap: 10 },
  line: { flex: 1, borderBottomWidth: 1, borderColor: colors.marked, color: colors.text, padding: 4 },
  body: { minHeight: 280, backgroundColor: colors.card, borderRadius: 16, padding: 16, color: colors.text, fontSize: 16, lineHeight: 26, textAlignVertical: "top" },
  rating: { flexDirection: "row", alignItems: "center" },
  label: { color: colors.text },
  face: { flex: 1, alignItems: "center" },
  muted: { color: colors.muted },
}));
