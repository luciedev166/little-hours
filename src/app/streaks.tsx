import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { getStreaks } from "../streaks";
import { bold, colors, themed } from "../theme";
import { Card, Page, SNUG, Text } from "../ui";

export default function Streaks() {
  const [streaks, setStreaks] = useState(getStreaks);
  useFocusEffect(useCallback(() => setStreaks(getStreaks()), []));

  const card = (title: string, hint: string, { current, best, week }: ReturnType<typeof getStreaks>["nature"]) => (
    <Card title={title}>
      <View style={styles.row}>
        <Text style={styles.big}>{current}</Text>
        <Text style={styles.text}>{current === 1 ? "day" : "days"} in a row</Text>
      </View>
      <View style={styles.week}>
        {week.map(({ date, done }) => (
          <View key={date} style={styles.day}>
            <View style={[styles.dot, done && styles.done]}>
              <Text maxFontSizeMultiplier={SNUG} style={styles.check}>{done ? "✓" : ""}</Text>
            </View>
            <Text style={styles.muted}>{new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "narrow" })}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.muted}>Longest so far: {best}</Text>
      <Text style={styles.muted}>{hint}</Text>
    </Card>
  );

  return (
    <Page>
      <ScrollView contentContainerStyle={styles.screen}>
        {card("Writing", "A journal entry or a reflection counts.", streaks.writing)}
        {card("Nature", "Days you answered Yes to time in nature.", streaks.nature)}
      </ScrollView>
    </Page>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: { padding: 20, paddingTop: 28, gap: 28 },
  row: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  big: { fontFamily: bold, fontSize: 48, color: colors.accent },
  text: { flexShrink: 1, color: colors.text, fontSize: 16 },
  week: { flexDirection: "row", justifyContent: "space-between" },
  day: { alignItems: "center", gap: 4 },
  dot: { width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: colors.marked, alignItems: "center", justifyContent: "center" },
  done: { backgroundColor: colors.accent, borderColor: colors.accent },
  check: { color: colors.card },
  muted: { color: colors.muted, fontSize: 12 },
}));
