import { ReactNode, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Day } from "../records";
import { colors } from "../theme";
import { Card, Text, TextInput } from "../ui";

const PROMPTS = [
  "What is something good that happened today, however small?",
  "What moment today made me feel genuinely happy or alive?",
  "What was difficult today, and how can I be kinder to myself about it?",
  "What did I learn about myself today?",
  "What is one small thing I did today that brings me closer to the person I want to become?",
  "Did I spend today in a way that reflects what matters to me?",
];

type Props = { day: Day; set: (changes: Partial<Day>) => void; ratings: ReactNode; saveButton: ReactNode };

export default function Reflection({ day, set, ratings, saveButton }: Props) {
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(!!day.extra);
  const [rate, setRate] = useState(false);
  const written = !!(day.answer || day.extra);

  const link = (label: string, onPress: () => void) => (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );

  const box = (value: string | null, onChangeText: (text: string) => void, hint: string) => (
    <TextInput style={styles.input} value={value ?? ""} onChangeText={onChangeText} placeholder={hint} placeholderTextColor={colors.muted} multiline />
  );

  return (
    <Card title="Reflection">
      {!open ? (
        <>
          {written && day.prompt && <Text style={styles.question}>{day.prompt}</Text>}
          {day.answer && <Text style={styles.text}>{day.answer}</Text>}
          {day.extra && <Text style={styles.text}>{day.extra}</Text>}
          {!written && <Text style={styles.hint}>Only if you feel like it.</Text>}
          {link(written ? "Edit reflection" : "Write Reflection", () => setOpen(true))}
        </>
      ) : (
        <>
          {day.prompt ? (
            <>
              <Text style={styles.question}>{day.prompt}</Text>
              {link("Choose another question", () => set({ prompt: null }))}
              {box(day.answer, (answer) => set({ answer }), "Take your time…")}
            </>
          ) : (
            <>
              <Text style={styles.hint}>Pick one question.</Text>
              {PROMPTS.map((prompt) => (
                <Pressable key={prompt} style={styles.option} onPress={() => set({ prompt })}>
                  <Text style={styles.text}>{prompt}</Text>
                </Pressable>
              ))}
            </>
          )}
          {more ? box(day.extra, (extra) => set({ extra }), "Anything else on your mind…") : link("+ Add more thoughts", () => setMore(true))}
          {link(rate ? "Hide ratings" : "Rate my day (optional)", () => setRate(!rate))}
          {rate && ratings}
          {saveButton}
          {link("Close", () => setOpen(false))}
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  question: { color: colors.accent, fontSize: 16 },
  text: { color: colors.text, lineHeight: 22 },
  hint: { color: colors.muted },
  link: { color: colors.accent, textDecorationLine: "underline", paddingVertical: 4 },
  option: { backgroundColor: colors.soft, borderRadius: 14, padding: 12 },
  input: { backgroundColor: colors.soft, borderRadius: 18, padding: 12, color: colors.text, minHeight: 90, textAlignVertical: "top" },
});
