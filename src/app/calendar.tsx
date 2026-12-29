import { Text, View } from "react-native";
import { colors } from "../theme";

export default function Calendar() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: colors.text, fontSize: 32 }}>Calendar</Text>
    </View>
  );
}
