import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { duration, lastDays, sleepMinutes, TARGET_HOURS } from "../records";
import SleepInfo from "../components/SleepInfo";
import { colors } from "../theme";
import { Card, Page, Text } from "../ui";

type Entry = ReturnType<typeof lastDays>[number];

function average(days: Entry[], key: "physical" | "mental" | "goals") {
  const values = days.map((d) => d[key]).filter((v): v is number => v !== null);
  if (values.length === 0) return "N/A";
  return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
}

export default function Insights() {
  const [month, setMonth] = useState(() => lastDays(30));
  useFocusEffect(useCallback(() => setMonth(lastDays(30)), []));
  const [info, setInfo] = useState(false);
  const week = month.slice(0, 7);

  const nights = week.map(sleepMinutes).filter((m): m is number => m !== null);
  const total = nights.reduce((a, b) => a + b, 0);
  const debt = nights.reduce((sum, m) => sum + Math.max(0, TARGET_HOURS * 60 - m), 0);
  const short = nights.filter((m) => m < TARGET_HOURS * 60).length;
  const out = (days: Entry[]) => days.filter((d) => d.nature === 1).length;
  const history = month.filter((d) => d.physical || d.mental || d.goals);

  const card = (title: string, body: string) => (
    <Card title={title}>
      <Text style={styles.text}>{body}</Text>
    </Card>
  );

  return (
    <Page>
    <ScrollView contentContainerStyle={styles.screen}>
      {card(
        "Sleep, last 7 days",
        nights.length === 0
          ? "No sleep logged yet."
          : `Nights logged: ${nights.length}\nAverage: ${duration(total / nights.length)}\nEstimated sleep debt: ${duration(debt)}\n${short} of ${nights.length} logged nights were under your ${TARGET_HOURS}h target.\nThese are estimates, not medical advice.`
      )}
      <Pressable onPress={() => setInfo(true)} hitSlop={8}>
        <Text style={styles.link}>How is sleep debt calculated? ›</Text>
      </Pressable>
      <SleepInfo visible={info} onClose={() => setInfo(false)} />
      {card(
        "Reflection averages (out of 5)",
        `Last 7 days\nPhysical ${average(week, "physical")}, mental ${average(week, "mental")}, goals ${average(week, "goals")}\n\nLast 30 days\nPhysical ${average(month, "physical")}, mental ${average(month, "mental")}, goals ${average(month, "goals")}`
      )}
      {card(
        "Reflection history",
        history.length === 0
          ? "No reflections yet."
          : history.map((d) => `${d.date}: physical ${d.physical ?? "N/A"}, mental ${d.mental ?? "N/A"}, goals ${d.goals ?? "N/A"}`).join("\n")
      )}
      {card("Nature", `Days outdoors this week: ${out(week)}\nIn the last 30 days: ${out(month)}`)}
    </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  link: { color: colors.accent, textDecorationLine: "underline", textAlign: "right" },
  screen: { padding: 20, gap: 24 },
  text: { color: colors.text, lineHeight: 22 },
});
