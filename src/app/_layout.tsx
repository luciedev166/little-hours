import {
  useFonts,
  ZenMaruGothic_500Medium,
  ZenMaruGothic_700Bold,
} from "@expo-google-fonts/zen-maru-gothic";
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { backupNow, getVersion, subscribeRestore } from "../backup";
import { updatePinned } from "../notify";
import { play, startAudio } from "../sound";
import { bold, colors, getDark, isDark, subscribe } from "../theme";
import { SNUG, Text } from "../ui";

export default function RootLayout() {
  const dark = useSyncExternalStore(subscribe, getDark);
  const [loaded] = useFonts({ ZenMaruGothic_500Medium, ZenMaruGothic_700Bold });

  const restored = useSyncExternalStore(subscribeRestore, getVersion);

  useEffect(startAudio, []);

  // Update the pinned notification on opening and on leaving the app
  useEffect(() => {
    updatePinned().catch(console.warn);
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "background") backupNow().catch(console.warn);
      updatePinned().catch(console.warn);
    });
    return () => listener.remove();
  }, []);

  if (!loaded) return null;

  // A new key redraws every screen in the new colours
  return <Screens key={`${dark ? "dark" : "light"}-${restored}`} />;
}

function Screens() {
  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Tabs
        screenListeners={{ tabPress: () => play("tap") }}
        screenOptions={{
          headerShown: false,
          tabBarPosition: "top",
          tabBarIconStyle: { display: "none" },
          tabBarActiveTintColor: colors.text,
          tabBarInactiveTintColor: colors.muted,
          tabBarActiveBackgroundColor: colors.marked,
          tabBarInactiveBackgroundColor: colors.soft,
          tabBarLabelPosition: "beside-icon",
          tabBarItemStyle: {
            borderTopLeftRadius: 14,
            borderTopRightRadius: 14,
            overflow: "hidden",
            marginHorizontal: 1,
            paddingHorizontal: 0,
            marginTop: 6,
          },
          tabBarStyle: {
            backgroundColor: colors.background,
            borderBottomWidth: 3,
            borderBottomColor: colors.marked,
            elevation: 0,
          },
          // Five tabs share one row, so the names shrink to fit instead of being cut off
          tabBarLabel: ({ color, children }) => (
            <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={SNUG} style={{ fontSize: 12, fontFamily: bold, color }}>
              {children}
            </Text>
          ),
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="me" options={{ title: "Me" }} />
        <Tabs.Screen name="calendar" options={{ title: "Calendar" }} />
        <Tabs.Screen name="streaks" options={{ title: "Streaks" }} />
        <Tabs.Screen name="insights" options={{ title: "Insights" }} />
      </Tabs>
    </>
  );
}
