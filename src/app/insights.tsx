import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Platform, Modal, ScrollView, StyleSheet, View } from "react-native";
import { duration, lastDays, sleepMinutes, TARGET_HOURS } from "../records";
import SleepInfo from "../components/SleepInfo";
import { colors, themed } from "../theme";
import { Card, Page, SNUG, Text, Pressable } from "../ui";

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
  const [help, setHelp] = useState(false);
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
      <Pressable style={styles.help} onPress={() => setHelp(true)} hitSlop={10} accessibilityLabel="What Insights shows">
        <Text maxFontSizeMultiplier={SNUG} style={styles.mark}>?</Text>
      </Pressable>
      <Modal visible={help} animationType="slide" onRequestClose={() => setHelp(false)}>
        <Page>
          <ScrollView contentContainerStyle={[styles.screen, { paddingTop: Platform.OS === "ios" ? 64 : 48 }]}>
            <Pressable onPress={() => setHelp(false)} hitSlop={12}>
              <Text style={{ color: colors.accent, fontSize: 18 }}>‹ Back</Text>
            </Pressable>
            <Text style={styles.text}>Insights looks back at your patterns.</Text>
            {card("Sleep", "Your last 7 days: nights logged, average sleep, and how far under your target you were.")}
            {card("Day ratings", "Your Physical, Mental and Goals averages for the last 7 and 30 days.")}
            {card("Rating history", "Each rated day from the last 30 days.")}
            {card("Nature", "How many days you got outside in the last 7 and 30 days.")}
          </ScrollView>
        </Page>
      </Modal>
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
        "Day ratings (out of 5)",
        `Last 7 days\nPhysical ${average(week, "physical")}, mental ${average(week, "mental")}, goals ${average(week, "goals")}\n\nLast 30 days\nPhysical ${average(month, "physical")}, mental ${average(month, "mental")}, goals ${average(month, "goals")}`
      )}
      {card(
        "Rating history",
        history.length === 0
          ? "No ratings yet."
          : history.map((d) => `${d.date}: physical ${d.physical ?? "N/A"}, mental ${d.mental ?? "N/A"}, goals ${d.goals ?? "N/A"}`).join("\n")
      )}
      {card("Nature", `Days outdoors this week: ${out(week)}\nIn the last 30 days: ${out(month)}`)}
    </ScrollView>
    </Page>
  );
}

const styles = themed(() => StyleSheet.create({
  help: { alignSelf: "flex-end", width: 32, height: 32, borderRadius: 16, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center", marginBottom: -12 },
  mark: { color: colors.card, fontSize: 17 },
  link: { color: colors.accent, textDecorationLine: "underline", textAlign: "right" },
  screen: { padding: 20, gap: 24 },
  text: { color: colors.text, lineHeight: 22 },
}));
