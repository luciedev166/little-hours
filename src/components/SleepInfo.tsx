import { Platform, Modal, ScrollView, StyleSheet, View } from "react-native";
import { TARGET_HOURS } from "../records";
import { colors, themed } from "../theme";
import { Art, Card, Page, Text, Pressable } from "../ui";

export default function SleepInfo({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const card = (title: string, body: string) => (
    <Card title={title}>
      <Text style={styles.text}>{body}</Text>
    </Card>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <Page>
        <ScrollView contentContainerStyle={styles.screen}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>
          <View style={styles.center}>
            <Art name="sleepy" width={180} />
          </View>
          {card("One night", `Your target (${TARGET_HOURS}h) minus the hours you slept. If you slept longer, it counts as zero.`)}
          {card("For example", `Slept 23:30, woke 05:30 = 6h.\n${TARGET_HOURS}h − 6h = ${TARGET_HOURS - 6}h short.`)}
          {card("Your week", "The shortfalls from the last 7 days are added together. Nights you didn’t log are left out, and long nights don’t cancel short ones.")}
          {card("Keep in mind", "This is a simple estimate, not a medical measure or diagnosis.")}
        </ScrollView>
      </Page>
    </Modal>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: { padding: 20, paddingTop: Platform.OS === "ios" ? 64 : 48, gap: 24 },
  back: { fontSize: 18, color: colors.accent },
  center: { alignItems: "center" },
  text: { color: colors.text, lineHeight: 22 },
}));
