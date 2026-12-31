import { useCallback, useEffect, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import Cat from "../components/Cat";
import { weekMood } from "../mood";
import { AppState, KeyboardAvoidingView, ScrollView, StyleSheet, View } from "react-native";
import AnnouncementCard from "../components/AnnouncementCard";
import BackupCard from "../components/BackupCard";
import ExpiredCard from "../components/ExpiredCard";
import UpcomingCard from "../components/UpcomingCard";
import TaskCard from "../components/TaskCard";
import { today } from "../dates";
import { getExpiredTasks, getTodayTasks, getUpcomingTasks, getWeekTasks } from "../db";
import { updatePinned } from "../notify";
import { bold, colors, isDark, toggleTheme, themed } from "../theme";
import { checkUnlocks } from "../unlocks";
import { Art, DateHeader, Page, SNUG, Text, Pressable, useBento } from "../ui";

export default function Index() {
  const [todayTasks, setTodayTasks] = useState(getTodayTasks);
  const [weekTasks, setWeekTasks] = useState(getWeekTasks);
  const [expiredTasks, setExpiredTasks] = useState(getExpiredTasks);

  const [upcomingTasks, setUpcomingTasks] = useState(getUpcomingTasks);
  const [mood, setMood] = useState(weekMood);
  useFocusEffect(useCallback(() => setMood(weekMood()), []));

  const bento = useBento();

  function refresh() {
    setTodayTasks(getTodayTasks());
    setWeekTasks(getWeekTasks());
    setExpiredTasks(getExpiredTasks());
    setUpcomingTasks(getUpcomingTasks());
    checkUnlocks();
  }

  // Update the notification whenever tasks change
  useEffect(() => {
    updatePinned().catch(console.warn);
  }, [todayTasks, weekTasks, expiredTasks]);

  // Reload when you come back to the app, in case the date changed
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => listener.remove();
  }, []);

  return (
    <Page wide={bento.wide}>
    <KeyboardAvoidingView style={styles.fill} behavior="padding">
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        <View style={bento.board}>
        <View style={bento.column}>
        <View style={styles.name}>
          <Text style={styles.title}>Little Hours</Text>
          <Art name="leaf" width={28} />
          <Pressable style={styles.mode} onPress={toggleTheme} hitSlop={10} accessibilityLabel={isDark ? "Switch to light mode" : "Switch to dark mode"}>
            <Text maxFontSizeMultiplier={SNUG} style={styles.modeIcon}>{isDark ? "☀︎" : "☾"}</Text>
          </Pressable>
        </View>
        <DateHeader
          date={today()}
          right={
            <Pressable style={styles.perch} onPress={() => router.push("/me")} accessibilityLabel="Open Me">
              <Cat mood={mood} width={92} />
            </Pressable>
          }
        />
        <TaskCard heading="Today’s Tasks" tasks={todayTasks} onChange={refresh} />
        </View>
        <View style={bento.column}>
        <TaskCard heading="This Week" tasks={weekTasks} isWeek onChange={refresh} />
        <UpcomingCard tasks={upcomingTasks} onChange={refresh} />
        <ExpiredCard tasks={expiredTasks} onChange={refresh} />
        </View>
        <View style={bento.last}>
          <View style={bento.tile}><AnnouncementCard /></View>
          <View style={bento.tile}><BackupCard /></View>
        </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </Page>
  );
}

const styles = themed(() => StyleSheet.create({
  fill: { flex: 1 },
  screen: { flexGrow: 1, padding: 20 },
  name: { flexDirection: "row", alignItems: "center", gap: 6 },
  mode: { marginLeft: "auto", width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.marked, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" },
  modeIcon: { fontSize: 18, color: colors.accent },
  perch: { marginLeft: "auto", alignSelf: "flex-end", marginBottom: -5 },
  title: { flexShrink: 1, fontFamily: bold, fontSize: 28, color: colors.text },
}));
