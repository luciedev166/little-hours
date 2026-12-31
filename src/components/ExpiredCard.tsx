import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { nextDays } from "../dates";
import { deleteTask, moveToWeek, rescheduleTask, Task } from "../db";
import { bold, cardStyle, colors, themed } from "../theme";
import { Art, tapeStyle, Text, Pressable } from "../ui";

type Props = { tasks: Task[]; onChange: () => void };

export default function ExpiredCard({ tasks, onChange }: Props) {
  const [open, setOpen] = useState(true);
  const [pickingId, setPickingId] = useState<number | null>(null);

  function confirmDelete(task: Task) {
    Alert.alert("Delete task?", task.title, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteTask(task.id);
          onChange();
        },
      },
    ]);
  }

  function confirmClear() {
    Alert.alert("Clear all expired tasks?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: () => { tasks.forEach((task) => deleteTask(task.id)); onChange(); } },
    ]);
  }

  return (
    <View style={styles.card}>
      <Art name="tape" width={90} style={tapeStyle} />
      <Pressable style={styles.header} onPress={() => setOpen(!open)}>
        <Text style={styles.heading}>Expired Tasks</Text>
        <Text style={styles.muted}>
          {tasks.length} {open ? "▲" : "▼"}
        </Text>
      </Pressable>

      {open && tasks.length === 0 && <Text style={styles.empty}>Nothing overdue ♡</Text>}

      {open &&
        tasks.map((task) => (
          <View key={task.id} style={styles.item}>
            <Text style={styles.task}>{task.title}</Text>
            <Text style={styles.small}>
              {task.planned_day ? `Was due ${task.planned_day}` : "From an earlier week"}
            </Text>

            <View style={styles.actions}>
              <Pressable
                style={styles.chip}
                onPress={() => setPickingId(pickingId === task.id ? null : task.id)}
              >
                <Text style={styles.action}>Reschedule</Text>
              </Pressable>
              <Pressable
                style={styles.chip}
                onPress={() => {
                  moveToWeek(task.id);
                  onChange();
                }}
              >
                <Text style={styles.action}>To This Week</Text>
              </Pressable>
              <Pressable style={styles.chip} onPress={() => confirmDelete(task)}>
                <Text style={styles.action}>Delete</Text>
              </Pressable>
            </View>

            {pickingId === task.id && (
              <View style={styles.actions}>
                {nextDays().map((d, i) => (
                  <Pressable
                    key={d.value}
                    style={[styles.chip, styles.dayChip]}
                    onPress={() => {
                      rescheduleTask(task.id, d.value);
                      setPickingId(null);
                      onChange();
                    }}
                  >
                    <Text style={styles.action}>{i === 0 ? "Today" : d.label}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        ))}

      {open && tasks.length > 0 && (
        <Pressable style={styles.clear} onPress={confirmClear} hitSlop={8}>
          <Text style={styles.muted}>Clear list</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  card: { ...cardStyle },
  clear: { alignSelf: "flex-end", marginTop: 14 },
  header: { flexDirection: "row", justifyContent: "space-between" },
  heading: { flexShrink: 1, fontFamily: bold, fontSize: 20, color: colors.text },
  muted: { color: colors.muted },
  empty: { color: colors.muted, marginTop: 16 },
  item: { marginTop: 16 },
  task: { fontSize: 16, color: colors.text },
  small: { fontSize: 12, color: colors.muted },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  chip: { borderRadius: 12, borderWidth: 1, borderColor: colors.soft, padding: 8 },
  dayChip: { backgroundColor: colors.soft },
  action: { color: colors.text },
}));
