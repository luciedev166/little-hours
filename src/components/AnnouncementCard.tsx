import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Announcement, checkAnnouncements, dismiss } from "../announcements";
import { bold, cardStyle, colors, themed } from "../theme";
import { Art, Pressable, SNUG, tapeStyle, Text } from "../ui";

export default function AnnouncementCard() {
  const [items, setItems] = useState(checkAnnouncements);
  useFocusEffect(useCallback(() => setItems(checkAnnouncements()), []));

  function open(item: Announcement) {
    if (item.type === "sleep") router.navigate("/insights");
    else
      router.navigate({
        pathname: "/calendar",
        params: { jump: String(Date.now()) },
      });
  }

  return (
    <View style={styles.card}>
      <Art name="tape" width={90} style={tapeStyle} />
      <View style={styles.top}>
        <Text style={styles.heading}>Announcements</Text>
        <Pressable
          style={styles.help}
          hitSlop={10}
          accessibilityLabel="What announcements are for"
          onPress={() =>
            Alert.alert(
              "What are announcements?",
              "Gentle reminders. They show up when:\n\n• nothing has been written or rated for 7 days\n• sleep debt is over 5 hours in the last 7 days\n• it’s Friday or later with no nature time this week\n\nTap one to view it, or ✕ to dismiss it.",
            )
          }
        >
          <Text maxFontSizeMultiplier={SNUG} style={styles.mark}>?</Text>
        </Pressable>
      </View>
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

const styles = themed(() =>
  StyleSheet.create({
    card: { ...cardStyle, gap: 12 },
    top: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    help: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.marked,
      alignItems: "center",
      justifyContent: "center",
    },
    mark: { color: colors.muted, fontSize: 12 },
    heading: { flexShrink: 1, fontFamily: bold, fontSize: 20, color: colors.text },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.soft,
      borderRadius: 14,
      padding: 12,
    },
    grow: { flex: 1 },
    text: { color: colors.text },
    muted: { color: colors.muted },
  }),
);
