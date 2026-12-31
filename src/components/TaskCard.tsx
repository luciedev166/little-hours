import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { today, weekDays } from "../dates";
import { addTask, deleteTask, Task, toggleTask, updateTask } from "../db";
import { bold, cardStyle, colors, themed } from "../theme";
import { Art, SNUG, tapeStyle, Text, TextInput, Pressable } from "../ui";

type Props = { heading: string; tasks: Task[]; isWeek?: boolean; onChange: () => void };

export default function TaskCard({ heading, tasks, isWeek, onChange }: Props) {
  const [open, setOpen] = useState(true);
  const [text, setText] = useState("");
  const [day, setDay] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const days = weekDays();
  const choices = [{ label: "Any day", value: null }, ...days.filter((d) => d.value >= today())];
  const doneCount = tasks.filter((task) => task.completed_at).length;

  function resetInput() {
    setText("");
    setDay(null);
    setEditingId(null);
  }

  function saveTask() {
    if (!text.trim()) return;
    if (editingId !== null) updateTask(editingId, text.trim(), day);
    else addTask(text.trim(), isWeek ? day : today());
    onChange();
    resetInput();
  }

  function startEdit(task: Task) {
    if (editingId === task.id) return resetInput();
    setEditingId(task.id);
    setText(task.title);
    setDay(task.planned_day);
  }

  function confirmDelete(task: Task) {
    Alert.alert("Delete task?", task.title, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteTask(task.id);
          onChange();
          if (editingId === task.id) resetInput();
        },
      },
    ]);
  }

  function confirmClear() {
    const remove = (list: Task[]) => {
      list.forEach((task) => deleteTask(task.id));
      resetInput();
      onChange();
    };
    Alert.alert(`Clear ${heading}?`, isWeek ? "This includes today’s tasks in this week." : "These also leave This Week.", [
      { text: "Cancel", style: "cancel" },
      { text: "Done only", onPress: () => remove(tasks.filter((task) => task.completed_at)) },
      { text: "All", style: "destructive", onPress: () => remove(tasks) },
    ]);
  }

  return (
    <View style={styles.card}>
      <Art name="tape" width={90} style={tapeStyle} />
      <Pressable style={styles.header} onPress={() => setOpen(!open)}>
        <Text style={styles.heading}>{heading}</Text>
        <Text style={styles.muted}>
          {isWeek ? `${tasks.length - doneCount} left` : `${doneCount}/${tasks.length}`}{" "}
          {open ? "▲" : "▼"}
        </Text>
      </Pressable>

      {open && (
        <>
          {tasks.map((task) => (
            <View key={task.id} style={styles.row}>
              <Pressable
                style={styles.toggle}
                sound={task.completed_at ? "tap" : "done"}
                onPress={() => {
                  toggleTask(task);
                  onChange();
                }}
              >
                <View style={[styles.box, task.completed_at && styles.filled]}>
                  <Text maxFontSizeMultiplier={SNUG} style={styles.white}>{task.completed_at ? "✓" : ""}</Text>
                </View>
                <View style={styles.grow}>
                  <Text style={[styles.task, task.completed_at && styles.taskDone]}>
                    {task.title}
                  </Text>
                  {isWeek && (
                    <Text style={styles.small}>
                      {days.find((d) => d.value === task.planned_day)?.label ?? "Any day"}
                    </Text>
                  )}
                </View>
              </Pressable>
              <Pressable hitSlop={8} onPress={() => startEdit(task)}>
                <Text style={styles.icon}>✎</Text>
              </Pressable>
              <Pressable hitSlop={8} onPress={() => confirmDelete(task)}>
                <Text style={styles.icon}>✕</Text>
              </Pressable>
            </View>
          ))}

          {isWeek && (
            <View style={styles.chips}>
              {choices.map((c) => (
                <Pressable
                  key={c.label}
                  style={[styles.chip, day === c.value && styles.filled]}
                  onPress={() => setDay(c.value)}
                >
                  <Text style={day === c.value ? styles.white : styles.muted}>{c.label}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <View style={styles.row}>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={setText}
              onSubmitEditing={saveTask}
              placeholder="Add a task…"
              placeholderTextColor={colors.muted}
            />
            <Pressable style={styles.button} onPress={saveTask}>
              <Text style={styles.white}>{editingId === null ? "Add" : "Save"}</Text>
            </Pressable>
          </View>
          {tasks.length > 0 && (
            <Pressable style={styles.clear} onPress={confirmClear} hitSlop={8}>
              <Text style={styles.muted}>Clear list</Text>
            </Pressable>
          )}
        </>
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
  small: { fontSize: 12, color: colors.muted },
  white: { color: colors.card },
  row: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 16 },
  toggle: { borderBottomWidth: 1, borderColor: colors.marked, paddingBottom: 8, flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  grow: { flex: 1 },
  box: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  filled: { backgroundColor: colors.accent },
  task: { fontSize: 16, color: colors.text },
  taskDone: { color: colors.muted, textDecorationLine: "line-through" },
  icon: { fontSize: 18, color: colors.muted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 16 },
  chip: { borderRadius: 12, borderWidth: 1, borderColor: colors.soft, padding: 8 },
  input: { flex: 1, backgroundColor: colors.soft, borderRadius: 14, padding: 12, color: colors.text },
  button: { backgroundColor: colors.accent, borderRadius: 14, padding: 12 },
}));
