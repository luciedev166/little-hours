import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Announcement, checkAnnouncements, dismiss } from "../announcements";
import { bold, cardStyle, colors } from "../theme";
import { Art, Text } from "../ui";

export default function AnnouncementCard() {
  const [items, setItems] = useState(checkAnnouncements);
  useFocusEffect(useCallback(() => setItems(checkAnnouncements()), []));

  function open(item: Announcement) {
    if (item.type === "sleep") router.navigate("/insights");
    else router.navigate({ pathname: "/calendar", params: { jump: String(Date.now()) } });
  }

  return (
    <View style={styles.card}>
      <Art name="ribbon" width={46} style={{ position: "absolute", top: -12, alignSelf: "center" }} />
      <Text style={styles.heading}>Announcements</Text>
      {items.length === 0 && <Text style={styles.muted}>All caught up ♡</Text>}
      {items.map((item) => (
        <View key={item.type} style={styles.row}>
          <Pressable style={styles.grow} onPress={() => open(item)}>
            <Text style={styles.text}>{item.message}</Text>
            <Text style={styles.muted}>Tap to view</Text>
          </Pressable>
          <Pressable
            hitSlop={12}
            onPress={() => {
              dismiss(item);
              setItems(checkAnnouncements());
            }}
          >
            <Text style={styles.muted}>✕</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, gap: 12 },
  heading: { fontFamily: bold, fontSize: 20, color: colors.text },
  row: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.soft, borderRadius: 14, padding: 12 },
  grow: { flex: 1 },
  text: { color: colors.text },
  muted: { color: colors.muted },
});
