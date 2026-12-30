import {
  useFonts,
  ZenMaruGothic_500Medium,
  ZenMaruGothic_700Bold,
} from "@expo-google-fonts/zen-maru-gothic";
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState } from "react-native";
import { updatePinned } from "../notify";
import { bold, colors } from "../theme";

export default function RootLayout() {
  const [loaded] = useFonts({ ZenMaruGothic_500Medium, ZenMaruGothic_700Bold });

  // Update the pinned notification on opening and on leaving the app
  useEffect(() => {
    updatePinned().catch(console.warn);
    const listener = AppState.addEventListener("change", () => {
      updatePinned().catch(console.warn);
    });
    return () => listener.remove();
  }, []);

  if (!loaded) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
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
            marginHorizontal: 3,
            marginTop: 6,
          },
          tabBarStyle: {
            backgroundColor: colors.background,
            borderBottomWidth: 3,
            borderBottomColor: colors.marked,
            elevation: 0,
          },
          tabBarLabelStyle: { fontSize: 14, fontFamily: bold },
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="me" options={{ title: "Me" }} />
        <Tabs.Screen name="calendar" options={{ title: "Calendar" }} />
        <Tabs.Screen name="insights" options={{ title: "Insights" }} />
      </Tabs>
    </>
  );
}
