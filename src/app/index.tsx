import { useState } from "react";
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import TaskCard from "../components/TaskCard";
import { getTodayTasks, getWeekTasks } from "../db";
import { colors } from "../theme";

export default function Index() {
  const [todayTasks, setTodayTasks] = useState(getTodayTasks);
  const [weekTasks, setWeekTasks] = useState(getWeekTasks);

  function refresh() {
    setTodayTasks(getTodayTasks());
    setWeekTasks(getWeekTasks());
  }

  return (
    <KeyboardAvoidingView style={styles.fill} behavior="padding">
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Little Hours ♡</Text>
        <TaskCard
          heading="Today’s Tasks"
          tasks={todayTasks}
          onChange={refresh}
        />
        <TaskCard
          heading="This Week"
          tasks={weekTasks}
          isWeek
          onChange={refresh}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: { padding: 20, gap: 16 },
  title: { fontSize: 30, color: colors.text },
});
