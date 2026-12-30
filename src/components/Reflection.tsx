import { ReactNode, useState } from "react";
import { Platform, Modal, ScrollView, StyleSheet } from "react-native";
import { colors, themed } from "../theme";
import { Card, Page, Text, Pressable } from "../ui";

const PROMPTS = [
  "What is something good that happened today, however small?",
  "What moment today made me feel genuinely happy or alive?",
  "What was difficult today, and how can I be kinder to myself about it?",
  "What did I learn about myself today?",
  "What is one small thing I did today that brings me closer to the person I want to become?",
  "Did I spend today in a way that reflects what matters to me?",
];

export default function Reflection({ onPick, children }: { onPick: (prompt: string) => void; children: ReactNode }) {
  const [choosing, setChoosing] = useState(false);
  return (
    <Card title="Reflection">
      {children}
      <Pressable style={styles.add} onPress={() => setChoosing(true)}>
        <Text style={styles.link}>Choose a question</Text>
      </Pressable>
      <Modal visible={choosing} animationType="slide" onRequestClose={() => setChoosing(false)}>
        <Page>
          <ScrollView contentContainerStyle={styles.screen}>
            <Pressable onPress={() => setChoosing(false)} hitSlop={12}>
              <Text style={styles.link}>‹ Back</Text>
            </Pressable>
            {PROMPTS.map((prompt) => (
              <Pressable key={prompt} style={styles.option} onPress={() => { setChoosing(false); onPick(prompt); }}>
                <Text style={styles.text}>{prompt}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Page>
      </Modal>
    </Card>
  );
}

const styles = themed(() => StyleSheet.create({
  add: { borderWidth: 1, borderStyle: "dashed", borderColor: colors.accent, borderRadius: 14, padding: 12, alignItems: "center" },
  link: { color: colors.accent },
  screen: { padding: 24, paddingTop: Platform.OS === "ios" ? 64 : 48, gap: 14 },
  option: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.marked, borderRadius: 14, padding: 16 },
  text: { color: colors.text, lineHeight: 22 },
}));
