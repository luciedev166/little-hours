import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { parseTime } from "../dates";
import { updatePinned } from "../notify";
import { completedOn, Day, duration, getDay, getPhotos, saveDay, sleepMinutes } from "../records";
import { bold, colors, themed } from "../theme";
import { Card, DateHeader, Text, TextInput, Pressable, useBento, useTightSpace } from "../ui";
import JournalPhotos from "./JournalPhotos";
import Reflection from "./Reflection";
import { Modal, ScrollView } from "react-native";
import { draftKey, Entry, getDrafts, getEntries, Kind, RATINGS } from "../entries";
import { Page } from "../ui";
import Face from "./Face";
import Writer from "./Writer";

const isTime = (time: string) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(time);

export default function DayView({ date, onSave }: { date: string; onSave: () => void }) {
  const tight = useTightSpace();
  const bento = useBento();
  const [day, setDay] = useState(() => getDay(date));
  const [done, setDone] = useState(() => completedOn(date));

  useFocusEffect(useCallback(() => setDone(completedOn(date)), [date]));

  // Every change is saved right away. A half-typed time is left out until it is complete.
  function set(changes: Partial<Day>) {
    const next = { ...day, ...changes };
    setDay(next);
    const time = (value: string | null) => (isTime(value ?? "") ? value : null);
    saveDay(date, { ...next, bed: time(next.bed), wake: time(next.wake) });
    onSave();
  }

  const refreshPinned = () => updatePinned().catch(console.warn);
  const [bed, setBed] = useState(day.bed ?? "");
  const [wake, setWake] = useState(day.wake ?? "");
  const [sleepNote, setSleepNote] = useState("");

  function saveSleep() {
    const b = parseTime(bed);
    const w = parseTime(wake);
    const empty = !bed.trim() && !wake.trim();
    if (!empty && (!b || !w)) return setSleepNote("Fill in both times, like 23:30 or 11:30pm.");
    const length = sleepMinutes({ ...day, bed: b, wake: w });
    if (length !== null && length > 16 * 60) return setSleepNote(`That would be ${duration(length)}. Try adding am or pm.`);
    set({ bed: b, wake: w });
    setBed(b ?? "");
    setWake(w ?? "");
    setSleepNote(length === null ? "Sleep cleared." : `Saved ♡ ${duration(length)}`);
    refreshPinned();
  }

  const timeInput = (value: string, change: (text: string) => void, hint: string) => (
    <TextInput style={styles.input} value={value} onChangeText={(text) => { change(text); setSleepNote(""); }} placeholder={hint} placeholderTextColor={colors.muted} />
  );
  const minutes = isTime(day.bed ?? "") && isTime(day.wake ?? "") ? sleepMinutes(day) : null;
  const [entries, setEntries] = useState(() => getEntries(date));
  const [writing, setWriting] = useState<Entry | null>(null);
  const [drafts, setDrafts] = useState(() => getDrafts(date));
  const [showDone, setShowDone] = useState(false);

  const write = (kind: Kind, title = "") =>
    setWriting({ id: 0, date, kind, title, time: new Date().toTimeString().slice(0, 5), body: "", physical: null, mental: null, goals: null });

  function closeWriter() {
    setWriting(null);
    setEntries(getEntries(date));
    setDrafts(getDrafts(date));
    onSave();
  }

  const average = (key: (typeof RATINGS)[number]) => {
    const values = entries.flatMap((e) => e[key] ?? []);
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  };

  const boxes = (kind: Kind) =>
    entries.filter((e) => e.kind === kind).map((e) => (
      <Pressable key={e.id} style={styles.box} onPress={() => setWriting(e)}>
        <Text style={styles.boxTitle}>{e.title || "My day"}</Text>
        {kind === "journal" && !!e.time && <Text style={styles.label}>{e.time}</Text>}
        {!!e.body && <Text style={styles.text} numberOfLines={2}>{e.body}</Text>}
      </Pressable>
    ));

  const draftBoxes = (kind: Kind) =>
    drafts.filter((d) => d.draft.kind === kind).map((d) => (
      <Pressable key={draftKey(d.entry)} style={styles.add} onPress={() => setWriting(d.entry)}>
        <Text style={styles.link}>✎ Unsaved draft{d.draft.title ? `: ${d.draft.title}` : ""}</Text>
      </Pressable>
    ));

  const [photos, setPhotos] = useState(() => getPhotos(date));

  function reloadPhotos() {
    setPhotos(getPhotos(date));
    onSave();
  }

  // A nature photo means you spent time in nature
  function natureAdded() {
    saveDay(date, { ...getDay(date), nature: 1 });
    set({ nature: 1 });
    updatePinned().catch(console.warn);
  }

  const input = (key: "nature_note", hint: string) => (
    <TextInput style={styles.input} value={day[key] ?? ""} onChangeText={(text) => set({ [key]: text })} onEndEditing={refreshPinned} placeholder={hint} placeholderTextColor={colors.muted} />
  );

  const stats = [
    ["Sleep", minutes === null ? "Not logged" : duration(minutes)],
    ["Nature", day.nature === null ? "Not logged" : day.nature ? "Completed" : "No"],
  ];

  // Two of the calendar's three groups
  return (
    <>
      <View style={bento.column}>
      <DateHeader
        date={date}
        right={
          <Pressable style={styles.tab} onPress={() => setShowDone(true)}>
            <Text style={styles.white}>✓ Done · {done.length}</Text>
          </Pressable>
        }
      />
      <Reflection onPick={(prompt) => write("reflection", prompt)}>{boxes("reflection")}{draftBoxes("reflection")}</Reflection>

      <Card title="Journal">
        {boxes("journal")}
        {draftBoxes("journal")}
        <Pressable style={styles.add} onPress={() => write("journal")}>
          <Text style={styles.link}>{entries.some((e) => e.kind === "journal") ? "+ Add another entry" : "Tell me about your day"}</Text>
        </Pressable>
      </Card>

      </View>
      <View style={bento.last}>
      <View style={bento.tile}>
      <Card title="Nature">
        <View style={styles.row}>
          <Text style={[styles.text, styles.grow]}>Time in nature?</Text>
          {[1, 0].map((n) => (
            <Pressable key={n} style={[styles.chip, day.nature === n && styles.filled]} onPress={() => { set({ nature: day.nature === n ? null : n }); refreshPinned(); }}>
              <Text style={day.nature === n ? styles.white : styles.text}>{n ? "Yes" : "No"}</Text>
            </Pressable>
          ))}
        </View>
        {input("nature_note", "Nature note (optional)")}
        <JournalPhotos date={date} source="nature" photos={photos} onChange={reloadPhotos} onAdd={natureAdded} />
      </Card>

      </View>
      <View style={bento.tile}>
      <Card title="Health and wellbeing">
        <View style={[styles.row, tight && styles.wrap]}>
          <View style={[styles.grow, tight && styles.full]}>{timeInput(bed, setBed, "Slept, 23:30")}</View>
          <View style={[styles.grow, tight && styles.full]}>{timeInput(wake, setWake, "Woke, 06:45")}</View>
        </View>
        <Pressable style={styles.chip} onPress={saveSleep}>
          <Text style={styles.link}>Save sleep</Text>
        </Pressable>
        {!!sleepNote && <Text style={styles.label}>{sleepNote}</Text>}
        <View style={styles.tiles}>
          {stats.map(([label, value]) => (
            <View key={label} style={styles.tile}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.text}>{value}</Text>
            </View>
          ))}
          {RATINGS.map((key) => {
            const value = average(key);
            return (
              <View key={key} style={[styles.tile, { alignItems: "center" }]}>
                <Text style={styles.label}>{key[0].toUpperCase() + key.slice(1)}</Text>
                <Face value={value ?? 3} faded={value === null} />
                <Text style={styles.label}>{value === null ? "Not logged" : value.toFixed(1)}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      </View>
      </View>

      {writing && <Writer entry={writing} onClose={closeWriter} />}

      <Modal visible={showDone} animationType="slide" onRequestClose={() => setShowDone(false)}>
        <Page>
          <ScrollView contentContainerStyle={styles.sheet}>
            <Pressable onPress={() => setShowDone(false)} hitSlop={12}>
              <Text style={styles.link}>‹ Back</Text>
            </Pressable>
            <Text style={styles.boxTitle}>Tasks completed</Text>
            {done.length === 0 && <Text style={styles.label}>Nothing ticked off on this day.</Text>}
            {done.map((task) => (
              <Text key={task.id} style={styles.doneRow}>✓  {task.title}</Text>
            ))}
          </ScrollView>
        </Page>
      </Modal>
    </>
  );
}

const styles = themed(() => StyleSheet.create({
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tile: { backgroundColor: colors.soft, borderRadius: 18, padding: 12, minWidth: "30%", flexGrow: 1 },
  label: { fontSize: 12, color: colors.muted },
  text: { color: colors.text, lineHeight: 22 },
  white: { color: colors.card, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  grow: { flex: 1 },
  wrap: { flexWrap: "wrap" },
  full: { minWidth: "100%" },
  chip: { borderRadius: 16, borderWidth: 1, borderColor: colors.marked, padding: 9, alignItems: "center" },
  filled: { backgroundColor: colors.accent },
  input: { backgroundColor: colors.soft, borderRadius: 18, padding: 12, color: colors.text },
  box: { borderWidth: 1.5, borderColor: colors.marked, borderRadius: 14, padding: 12, gap: 2 },
  boxTitle: { fontFamily: bold, color: colors.text, fontSize: 16 },
  add: { borderWidth: 1, borderStyle: "dashed", borderColor: colors.accent, borderRadius: 14, padding: 12, alignItems: "center" },
  link: { color: colors.accent },
  tab: { marginLeft: "auto", alignSelf: "flex-end", backgroundColor: colors.accent, borderTopLeftRadius: 14, borderTopRightRadius: 14, paddingHorizontal: 14, paddingVertical: 8 },
  sheet: { padding: 24, paddingTop: Platform.OS === "ios" ? 64 : 48, gap: 16 },
  doneRow: { color: colors.text, fontSize: 16, paddingBottom: 12, borderBottomWidth: 1, borderColor: colors.marked },
}));
