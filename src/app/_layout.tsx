import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../theme";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarPosition: "top",
          tabBarIconStyle: { display: "none" },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.muted,
          tabBarActiveBackgroundColor: colors.soft,
          tabBarStyle: { backgroundColor: colors.background },
          tabBarLabelStyle: { fontSize: 15 },
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="calendar" options={{ title: "Calendar" }} />
        <Tabs.Screen name="insights" options={{ title: "Insights" }} />
      </Tabs>
    </>
  );
}
