import { Platform, Modal, ScrollView, StyleSheet, View } from "react-native";
import { bold, colors, themed } from "../theme";
import { Card, Page, Text, Pressable, useTightSpace } from "../ui";
import Cat from "./Cat";

const GUIDE = [
  { key: "mental", title: "Face shows Mental", names: ["Sleepy", "Calm", "Content", "Beaming"] },
  { key: "physical", title: "Pose shows Physical", names: ["Blanket", "Sitting", "Stretching", "Hopping"] },
  { key: "goals", title: "Plant shows Goals", names: ["Sprout", "Leaves", "Bud", "Flower"] },
] as const;

export default function Guide({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const tight = useTightSpace();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <Page>
        <ScrollView contentContainerStyle={styles.screen}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>
          <Text style={styles.text}>Your cat follows your ratings from the last 7 days.</Text>
          {GUIDE.map(({ key, title, names }) => (
            <Card key={key} title={title}>
              <View style={[styles.row, tight && styles.wrap]}>
                {names.map((name, i) => (
                  <View key={name} style={[styles.stage, tight && styles.half]}>
                    <Cat mood={{ mental: 3, physical: 3, goals: 3, [key]: i + 2 }} width={key === "goals" ? 36 : 70} onlyPlant={key === "goals"} />
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.score}>{i === 0 ? "1–2" : i + 2}</Text>
                  </View>
                ))}
              </View>
            </Card>
          ))}
        </ScrollView>
      </Page>
    </Modal>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: { padding: 20, paddingTop: Platform.OS === "ios" ? 64 : 48, gap: 24 },
  back: { fontSize: 18, color: colors.accent },
  text: { color: colors.text, lineHeight: 22 },
  row: { flexDirection: "row", alignItems: "flex-end" },
  wrap: { flexWrap: "wrap", rowGap: 16 },
  half: { minWidth: "45%" },
  stage: { flex: 1, alignItems: "center" },
  name: { fontFamily: bold, fontSize: 12, color: colors.text },
  score: { fontSize: 12, color: colors.muted },
}));
