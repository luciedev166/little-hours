import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Cat from "../components/Cat";
import Face from "../components/Face";
import Guide from "../components/Guide";
import ThemeCard from "../components/ThemeCard";
import { setWeather, useWeather, WEATHERS } from "../components/Sunlight";
import { RATINGS } from "../entries";
import { Mood, weekMood } from "../mood";
import { isOn, setOn } from "../sound";
import { bold, colors, themed } from "../theme";
import { Card, Page, SNUG, Text, Pressable, useTightSpace } from "../ui";

const fills = ["#F4C2C2", "#F9D5B5", "#FFEBA8", "#CFE8C4", "#BFD8F5"];

function caption({ physical, mental, goals }: Mood) {
  if (physical === null && mental === null && goals === null) return "Your cat is napping until you rate a day.";
  if (physical !== null && physical < 2.5) return "Your cat is bundled up. Physical has been low this week.";
  if (mental !== null && mental < 2.5) return "Your cat is sleepy. Mental has been low this week.";
  if (goals !== null && goals < 2.5) return "The little plant is still a sprout. Small steps count.";
  return "Here is how your week looks on your cat.";
}

export default function Me() {
  const [mood, setMood] = useState(weekMood);
  const [help, setHelp] = useState(false);
  const [audio, setAudio] = useState(() => ({ music: isOn("music"), sounds: isOn("sounds") }));
  const weather = useWeather();
  const { width, fontScale } = useWindowDimensions();
  const tight = useTightSpace();
  const grow = Math.min(fontScale, SNUG); // columns widen with their text
  useFocusEffect(useCallback(() => setMood(weekMood()), []));

  return (
    <Page>
      <ScrollView contentContainerStyle={styles.screen}>
        <View style={styles.center}>
          <Pressable style={styles.help} onPress={() => setHelp(true)} hitSlop={10} accessibilityLabel="What changes the cat">
            <Text maxFontSizeMultiplier={SNUG} style={styles.mark}>?</Text>
          </Pressable>
          <Cat mood={mood} width={Math.min(300, width - 40)} plant />
          <Text style={styles.caption}>{caption(mood)}</Text>
        </View>
        <Card title="Last 7 days">
          {RATINGS.map((key) => {
            const value = mood[key];
            return (
              <View key={key} style={styles.row}>
                <Face value={value ?? 3} size={28} faded={value === null} />
                <Text maxFontSizeMultiplier={SNUG} style={[styles.label, { width: 66 * grow }]}>{key[0].toUpperCase() + key.slice(1)}</Text>
                {[1, 2, 3, 4, 5].map((n) => (
                  <View key={n} style={[styles.bar, value !== null && n <= Math.round(value) && { backgroundColor: fills[Math.round(value) - 1] }]} />
                ))}
                <Text maxFontSizeMultiplier={SNUG} style={[styles.number, { width: 28 * grow }]}>{value === null ? "–" : value.toFixed(1)}</Text>
              </View>
            );
          })}
        </Card>
        <ThemeCard />
        <View style={[styles.row, tight && styles.wrap]}>
          {WEATHERS.map((name) => (
            <Pressable key={name} style={[styles.audio, tight && styles.half, weather === name && { backgroundColor: colors.marked }]} onPress={() => setWeather(name)}>
              <Text>{name[0].toUpperCase() + name.slice(1)}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[styles.row, tight && styles.wrap]}>
          {(["music", "sounds"] as const).map((key) => (
            <Pressable
              key={key}
              style={[styles.audio, tight && styles.half]}
              onPress={() => {
                setOn(key, !audio[key]);
                setAudio({ ...audio, [key]: !audio[key] });
              }}
            >
              <Text>{key === "music" ? "♪ Music" : "Button sounds"} {audio[key] ? "on" : "off"}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <Guide visible={help} onClose={() => setHelp(false)} />
    </Page>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: { padding: 20, gap: 28 },
  audio: { flex: 1, alignItems: "center", padding: 12, borderRadius: 14, borderWidth: 1.5, borderColor: colors.marked, backgroundColor: colors.card },
  center: { alignItems: "center", gap: 12 },
  help: { alignSelf: "flex-end", width: 32, height: 32, borderRadius: 16, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  mark: { fontFamily: bold, color: colors.card, fontSize: 17 },
  caption: { fontFamily: bold, color: colors.text, textAlign: "center", lineHeight: 22 },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  wrap: { flexWrap: "wrap" },
  half: { minWidth: "45%" },
  label: { color: colors.text },
  bar: { flex: 1, height: 14, borderRadius: 7, backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.marked },
  number: { textAlign: "right", color: colors.muted },
}));
