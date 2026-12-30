import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { updatePinned } from "../notify";
import { completedOn, Day, duration, getDay, getPhotos, saveDay, sleepMinutes } from "../records";
import { colors } from "../theme";
import { Art, Card, DateHeader, Text, TextInput } from "../ui";
import JournalPhotos from "./JournalPhotos";
import Reflection from "./Reflection";

const isTime = (time: string) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(time);

export default function DayView({ date, onSave }: { date: string; onSave: () => void }) {
  const [day, setDay] = useState(() => getDay(date));
  const [done, setDone] = useState(() => completedOn(date));

  useFocusEffect(useCallback(() => setDone(completedOn(date)), [date]));

  const set = (changes: Partial<Day>) => setDay((old) => ({ ...old, ...changes }));
  const minutes = isTime(day.bed ?? "") && isTime(day.wake ?? "") ? sleepMinutes(day) : null;
  const score = (value: number | null) => (value ? `${value}/5` : "Not logged");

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

  function save() {
    if ((day.bed || day.wake) && minutes === null) {
      return Alert.alert("Check sleep times", "Fill in both, in 24-hour form like 23:30 and 06:45.");
    }
    saveDay(date, day);
    updatePinned().catch(console.warn);
    onSave();
    Alert.alert("Saved ♡");
  }

  const input = (key: "journal" | "feeling" | "learned" | "improve" | "bed" | "wake" | "nature_note", hint: string, long?: boolean) => (
    <TextInput
      style={[styles.input, long && styles.long]}
      value={day[key] ?? ""}
      onChangeText={(text) => set({ [key]: text })}
      placeholder={hint}
      placeholderTextColor={colors.muted}
      multiline={long}
    />
  );

  const rating = (key: "physical" | "mental" | "goals", label: string) => (
    <View style={styles.row}>
      <Text style={[styles.text, styles.grow]}>{label}</Text>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} style={[styles.chip, day[key] === n && styles.filled]} onPress={() => set({ [key]: day[key] === n ? null : n })}>
          <Text style={day[key] === n ? styles.white : styles.text}>{n}</Text>
        </Pressable>
      ))}
    </View>
  );

  const stats = [
    ["Sleep", minutes === null ? "Not logged" : duration(minutes)],
    ["Nature", day.nature === null ? "Not logged" : day.nature ? "Completed" : "No"],
    ["Physical", score(day.physical)],
    ["Mental", score(day.mental)],
    ["Goals", score(day.goals)],
  ];

  const saveButton = (
    <Pressable style={styles.button} onPress={save}>
      <Text style={styles.white}>Save this day ♡</Text>
    </Pressable>
  );

  return (
    <View style={styles.stack}>
      <DateHeader date={date} />
      <Reflection
        day={day}
        set={set}
        saveButton={saveButton}
        ratings={
          <>
            {rating("physical", "Physical")}
            {rating("mental", "Mental")}
            {rating("goals", "Goals")}
          </>
        }
      />

      <Card title="Journal">
        {input("journal", "Dear diary…", true)}
        {day.nature_note && (
          <View style={styles.tile}>
            <View style={styles.row}>
              <Art name="leaf" width={16} />
              <Text style={styles.label}>From nature</Text>
            </View>
            <Text style={styles.text}>{day.nature_note}</Text>
          </View>
        )}
        <JournalPhotos date={date} source="journal" photos={photos} onChange={reloadPhotos} />
      </Card>

      <Card title="You completed!" tint={colors.butter}>
        {done.length === 0 && <Text style={styles.text}>No tasks completed</Text>}
        {done.map((task) => (
          <Text key={task.id} style={styles.text}>✓ {task.title}</Text>
        ))}
      </Card>

      <Card title="Health and wellbeing">
        <View style={styles.tiles}>
          {stats.map(([label, value]) => (
            <View key={label} style={styles.tile}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.text}>{value}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card title="Sleep and nature">
        <View style={styles.row}>
          <View style={styles.grow}>{input("bed", "Slept, 23:30")}</View>
          <View style={styles.grow}>{input("wake", "Woke, 06:45")}</View>
        </View>
        <View style={styles.row}>
          <Text style={[styles.text, styles.grow]}>Time in nature?</Text>
          {[1, 0].map((n) => (
            <Pressable key={n} style={[styles.chip, day.nature === n && styles.filled]} onPress={() => set({ nature: day.nature === n ? null : n })}>
              <Text style={day.nature === n ? styles.white : styles.text}>{n ? "Yes" : "No"}</Text>
            </Pressable>
          ))}
        </View>
        {input("nature_note", "Nature note (optional)")}
        <JournalPhotos date={date} source="nature" photos={photos.filter((p) => p.source === "nature")} onChange={reloadPhotos} onAdd={natureAdded} />
      </Card>

      {saveButton}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 24 },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tile: { backgroundColor: colors.soft, borderRadius: 18, padding: 12, minWidth: "30%", flexGrow: 1 },
  label: { fontSize: 12, color: colors.muted },
  text: { color: colors.text, lineHeight: 22 },
  white: { color: colors.card, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  grow: { flex: 1 },
  chip: { borderRadius: 16, borderWidth: 1, borderColor: colors.marked, padding: 9, alignItems: "center" },
  filled: { backgroundColor: colors.accent },
  input: { backgroundColor: colors.soft, borderRadius: 18, padding: 12, color: colors.text },
  long: { minHeight: 90, textAlignVertical: "top" },
  button: { backgroundColor: colors.accent, borderRadius: 24, padding: 15 },
});
