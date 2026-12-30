import { Alert, StyleSheet, View } from "react-native";
import { deleteTask, moveToWeek, Task, toggleTask } from "../db";
import { bold, cardStyle, colors, themed } from "../theme";
import { Art, Pressable, tapeStyle, Text } from "../ui";

export default function UpcomingCard({ tasks, onChange }: { tasks: Task[]; onChange: () => void }) {
  if (tasks.length === 0) return null;

  const action = (label: string, run: () => void) => (
    <Pressable style={styles.chip} onPress={run}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.card}>
      <Art name="tape" width={90} style={tapeStyle} />
      <Text style={styles.heading}>Coming up</Text>
      {tasks.map((task) => (
        <View key={task.id} style={styles.item}>
          <Text>{task.title}</Text>
          <Text style={styles.muted}>
            {task.planned_day
              ? new Date(`${task.planned_day}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
              : "Later"}
          </Text>
          <View style={styles.row}>
            {action("✓ Done", () => { toggleTask(task); onChange(); })}
            {action("To This Week", () => { moveToWeek(task.id); onChange(); })}
            {action("Delete", () =>
              Alert.alert("Delete task?", task.title, [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: () => { deleteTask(task.id); onChange(); } },
              ])
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  card: { ...cardStyle, gap: 12 },
  heading: { fontFamily: bold, fontSize: 20, color: colors.text },
  item: { gap: 4 },
  muted: { fontSize: 12, color: colors.muted },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderColor: colors.marked, borderRadius: 12, padding: 8 },
  link: { color: colors.accent },
}));
