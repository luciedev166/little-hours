import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { PALETTES } from "../palettes";
import { bold, colors, isDark, palette, setPalette, themed } from "../theme";
import { Card, Pressable, Text } from "../ui";
import { checkUnlocks } from "../unlocks";

export default function ThemeCard() {
  const [themes, setThemes] = useState(checkUnlocks);
  useFocusEffect(useCallback(() => setThemes(checkUnlocks()), []));

  return (
    <Card title="Themes">
      {themes.map(({ name, label, goal, unit, count, open }) => {
        const look = PALETTES[name][isDark ? "night" : "light"];
        const chosen = name === palette;
        const note = open
          ? chosen ? "Wearing it now ♡" : "Tap to wear"
          : unit === "tasks" ? `${count} of ${goal} tasks finished` : `Write ${goal} days in a row (best so far: ${count})`;
        return (
          <Pressable
            key={name}
            style={[styles.row, chosen && styles.chosen]}
            disabled={!open || chosen}
            onPress={() => setPalette(name)}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen, disabled: !open }}
            accessibilityLabel={`${label} theme. ${note}`}
          >
            <View style={[styles.swatches, !open && styles.locked]}>
              {[look.background, look.marked, look.accent].map((color) => (
                <View key={color} style={[styles.swatch, { backgroundColor: color }]} />
              ))}
            </View>
            <View style={styles.words}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.note}>{note}</Text>
            </View>
          </Pressable>
        );
      })}
    </Card>
  );
}

const styles = themed(() => StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: 14, borderWidth: 1.5, borderColor: colors.soft },
  chosen: { borderColor: colors.accent, backgroundColor: colors.soft },
  swatches: { flexDirection: "row" },
  locked: { opacity: 0.4 },
  swatch: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: colors.marked, marginRight: -6 },
  words: { flex: 1, marginLeft: 6 },
  label: { fontFamily: bold, color: colors.text },
  note: { fontSize: 12, color: colors.muted },
}));
