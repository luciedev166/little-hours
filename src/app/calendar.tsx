import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from "react-native";
import { Art, Page, SNUG, tapeStyle, Text, Pressable, useBento } from "../ui";
import DayView from "../components/DayView";
import { today, toDay } from "../dates";
import { markedDates } from "../records";
import { checkUnlocks } from "../unlocks";
import { cardStyle, colors, themed } from "../theme";

export default function Calendar() {
  const bento = useBento();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [marked, setMarked] = useState(markedDates);
  const reload = useCallback(() => {
    setMarked(markedDates());
    checkUnlocks();
  }, []);
  useFocusEffect(reload);

  // Coming from an announcement: show today
  const { jump } = useLocalSearchParams<{ jump?: string }>();
  useEffect(() => {
    if (!jump) return;
    setSelected(today());
    setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  }, [jump]);

  const year = month.getFullYear();
  const index = month.getMonth();
  const blanks = (month.getDay() + 6) % 7; // Monday first
  const length = new Date(year, index + 1, 0).getDate();
  const cells = [
    ...Array(blanks).fill(null),
    ...Array.from({ length }, (_, i) => toDay(new Date(year, index, i + 1))),
  ];

  return (
    <Page wide={bento.wide}>
    <KeyboardAvoidingView style={styles.fill} behavior="padding">
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        <View style={bento.board}>
        <View style={bento.column}>
        <View style={styles.card}>
          <Art name="tape" width={90} style={tapeStyle} />
          <View style={styles.header}>
            <Pressable hitSlop={12} onPress={() => setMonth(new Date(year, index - 1, 1))}>
              <Text style={styles.title}>‹</Text>
            </Pressable>
            <Text style={[styles.title, styles.month]}>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</Text>
            <Pressable hitSlop={12} onPress={() => setMonth(new Date(year, index + 1, 1))}>
              <Text style={styles.title}>›</Text>
            </Pressable>
          </View>

          <View style={styles.grid}>
            {["M", "T", "W", "T", "F", "S", "S"].map((name, i) => (
              <Text key={i} maxFontSizeMultiplier={SNUG} style={[styles.cell, styles.muted]}>{name}</Text>
            ))}
            {cells.map((date, i) => (
              <Pressable
                key={date ?? `blank${i}`}
                style={styles.cell}
                disabled={!date || date > today()}
                onPress={() => date && setSelected(date)}
              >
                <View
                  style={[
                    styles.day,
                    date !== null && marked.includes(date) && styles.marked,
                    date === today() && styles.today,
                    date === selected && styles.selected,
                  ]}
                >
                  <Text maxFontSizeMultiplier={SNUG} style={[styles.number, (!date || date > today()) && styles.muted, date === selected && styles.white]}>
                    {date ? Number(date.slice(8)) : ""}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        </View>
        <DayView key={selected} date={selected} onSave={reload} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </Page>
  );
}

const styles = themed(() => StyleSheet.create({
  fill: { flex: 1 },
  screen: { flexGrow: 1, padding: 20 },
  card: { ...cardStyle, padding: 12, paddingTop: 20 },
  header: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 8, marginBottom: 12 },
  title: { fontSize: 20, color: colors.text },
  month: { flexShrink: 1, textAlign: "center" },
  grid: { flexGrow: 1, flexDirection: "row", flexWrap: "wrap", alignContent: "space-between" },
  cell: { width: "14.28%", alignItems: "center", textAlign: "center", paddingVertical: 3 },
  day: { width: 36, height: 36, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "transparent" },
  marked: { backgroundColor: colors.marked },
  today: { borderColor: colors.accent },
  selected: { backgroundColor: colors.accent },
  number: { color: colors.text },
  white: { color: colors.card },
  muted: { color: colors.muted, opacity: 0.6 },
}));
