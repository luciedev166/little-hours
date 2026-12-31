import { ReactNode, useState } from "react";
import { Pressable as RNPressable, PressableProps, StyleProp, StyleSheet, Text as RNText, TextInput as RNTextInput, TextInputProps, TextProps, useWindowDimensions, View, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Defs, Path, Pattern, Rect, SvgXml } from "react-native-svg";
import Sunlight from "./components/Sunlight";
import { play, Sound } from "./sound";
import { bold, cardStyle, colors, font } from "./theme";

// For text in small fixed shapes, like circles and tabs: it still grows, but not past its shape
export const SNUG = 1.3;

// True with larger text or on a narrow phone, so side by side things can wrap
export function useTightSpace() {
  const { fontScale, width } = useWindowDimensions();
  return fontScale > 1.1 || width < 340;
}

// Three groups of cards that fill a tablet like a bento box:
// side by side when there is lots of room, two with the third below when there is some, stacked on a phone.
// The groups stay the same, so turning the tablet doesn't lose what you were typing.
export function useBento() {
  const { width, height, fontScale } = useWindowDimensions();
  const tablet = Math.min(width, height) >= 500;
  const room = tablet ? width / fontScale : 0;
  const columns = room >= 1100 ? 3 : room >= 700 ? 2 : 1;
  const wide = columns > 1;
  const inside = width - 40; // the page's padding
  const column: ViewStyle = { gap: 24, flexGrow: 1, width: wide ? Math.floor((inside - 24 * (columns - 1)) / columns) : "100%" };
  const board: ViewStyle = { gap: 24, flexGrow: wide ? 1 : 0, flexDirection: wide ? "row" : "column", flexWrap: wide ? "wrap" : "nowrap", alignContent: "stretch" };
  // The last group turns into a row of tiles when it sits below the others
  const below = columns === 2;
  const last: ViewStyle = { ...column, width: below ? inside : column.width, flexDirection: below ? "row" : "column" };
  const tile: ViewStyle = { flexGrow: 1, width: below ? (inside - 24) / 2 : "100%", flexShrink: below ? 1 : 0 };
  return { wide, board, column, last, tile };
}

// Every screen uses these, so the font is set in one place
export function Text({ style, ...props }: TextProps) {
  return <RNText {...props} style={[{ fontFamily: font, color: colors.text }, style]} />;
}

export function TextInput({ style, ...props }: TextInputProps) {
  return <RNTextInput {...props} style={[{ fontFamily: font, color: colors.text }, style]} />;
}

const Squishy = Animated.createAnimatedComponent(RNPressable);

// A button that squishes a little and makes a soft sound
export function Pressable({ sound = "tap", style, onPress, onPressIn, onPressOut, ...props }: Omit<PressableProps, "style"> & { sound?: Sound; style?: StyleProp<ViewStyle> }) {
  const [down, setDown] = useState(false);
  return (
    <Squishy
      {...props}
      onPress={(e) => { onPress?.(e); play(sound); }}
      onPressIn={(e) => { setDown(true); onPressIn?.(e); }}
      onPressOut={(e) => { setDown(false); onPressOut?.(e); }}
      style={[style, { transform: [{ scale: down ? 0.94 : 1 }], transitionProperty: "transform", transitionDuration: 140 }]}
    />
  );
}

// Our own little drawings
const art = {
  sleepy: { ratio: 0.85, xml: `<svg viewBox="0 0 120 102"><path d="M14 40L18 6l26 18zM94 40L90 6 64 24z" fill="#C9BBAE"/><ellipse cx="54" cy="56" rx="44" ry="40" fill="#FFF8F0" stroke="#C9BBAE" stroke-width="2"/><path d="M26 50h18M64 50h18" stroke="#44516B" stroke-width="3" stroke-linecap="round"/><path d="M29 52q6 8 12 0M67 52q6 8 12 0" fill="#44516B"/><path d="M27 62q8 7 16 0M65 62q8 7 16 0" stroke="#A99BC4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M49 74q5-4 10 0" stroke="#44516B" stroke-width="2" fill="none"/><path d="M80 70h30v20q0 10-15 10T80 90z" fill="#8FACD3"/><path d="M110 75q12 2 0 15" stroke="#8FACD3" stroke-width="5" fill="none"/><path d="M89 64q-5-7 0-13M101 64q-5-7 0-13" stroke="#B7CCE6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="80" cy="84" r="7" fill="#FFF8F0"/></svg>` },
  leaf: { ratio: 1, xml: `<svg viewBox="0 0 40 40"><path d="M10 30C3 16 14 4 36 4c0 22-11 33-26 26z" fill="#5F7FA8"/><path d="M10 30L4 37" stroke="#5F7FA8" stroke-width="3" stroke-linecap="round"/><path d="M10 30C16 23 21 18 28 12" stroke="#E9F0F8" stroke-width="2" fill="none" stroke-linecap="round"/></svg>` },
  tape: { ratio: 0.275, xml: `<svg viewBox="0 0 80 22"><rect width="80" height="22" fill="#D3E2F5"/><path d="M6 0v22M22 0v22M38 0v22M54 0v22M70 0v22M0 6h80M0 17h80" stroke="#8FACD3" stroke-width="7" opacity="0.45"/></svg>` },
  sparkle: { ratio: 1, xml: `<svg viewBox="0 0 26 26"><path d="M13 1Q15 11 25 13Q15 15 13 25Q11 15 1 13Q11 11 13 1z" fill="#FFE7A8" stroke="#44516B" stroke-width="1.2"/></svg>` },
  ribbon: { ratio: 0.6, xml: `<svg viewBox="0 0 50 30"><path d="M25 12C17 2 4 0 5 11s12 8 20 3c8 5 19 8 20-3S33 2 25 12z" fill="#A9C1E0"/><path d="M23 15l-8 14 7-3 4 4 0-14zM27 15l8 14-7-3-3 4V16z" fill="#8FACD3"/><circle cx="25" cy="13" r="4" fill="#7D9BC4"/></svg>` },
  flower: { ratio: 1, xml: `<svg viewBox="0 0 40 40"><g fill="#A9C1E0"><circle cx="20" cy="9" r="8"/><circle cx="31" cy="17" r="8"/><circle cx="27" cy="30" r="8"/><circle cx="13" cy="30" r="8"/><circle cx="9" cy="17" r="8"/></g><circle cx="20" cy="21" r="6" fill="#FFE7A8"/></svg>` },
  cat: { ratio: 0.65, xml: `<svg viewBox="0 0 120 78"><ellipse cx="68" cy="52" rx="44" ry="23" fill="#FFFFFF"/><path d="M106 54c14 8 4 24-24 20" stroke="#C9BBAE" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M16 36L18 12l17 13zM58 36l-2-24-17 13z" fill="#C9BBAE"/><circle cx="37" cy="44" r="24" fill="#FFF8F0"/><path d="M25 43q5 5 10 0M41 43q5 5 10 0M34 53q2 3 4 0q2 3 4 0" stroke="#55607A" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="23" cy="51" r="4" fill="#F5C6C6"/><circle cx="52" cy="51" r="4" fill="#F5C6C6"/></svg>` },
};

export function Art({ name, width, style }: { name: keyof typeof art; width: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={style} pointerEvents="none">
      <SvgXml xml={art[name].xml} width={width} height={width * art[name].ratio} />
    </View>
  );
}

export const tapeStyle = { position: "absolute", top: -12, alignSelf: "center", transform: [{ rotate: "-3deg" }] } as const;

export function Card({ title, tint, children }: { title: string; tint?: string; children: ReactNode }) {
  return (
    <View style={[{ ...cardStyle }, { gap: 10, paddingTop: 22 }, tint ? { backgroundColor: tint } : null]}>
      <Art name="tape" width={90} style={tapeStyle} />
      <Art name="sparkle" width={22} style={{ position: "absolute", top: -8, right: 10 }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Art name="flower" width={18} />
        <Text style={{ flexShrink: 1, fontFamily: bold, fontSize: 17, color: colors.text, backgroundColor: colors.line, paddingHorizontal: 8 }}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

// Big day number, like a planner page
export function DateHeader({ date, right }: { date: string; right?: ReactNode }) {
  const day = new Date(`${date}T12:00:00`);
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 12, borderBottomWidth: 2, borderColor: colors.marked }}>
      <Text maxFontSizeMultiplier={SNUG} style={{ fontFamily: bold, fontSize: 54, color: colors.accent }}>{day.getDate()}</Text>
      <View>
        <Text style={{ fontFamily: bold, fontSize: 18, color: colors.text }}>{day.toLocaleDateString("en-US", { weekday: "long" })}</Text>
        <Text style={{ color: colors.muted }}>{day.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</Text>
      </View>
      {right}
    </View>
  );
}

// Squared paper on a repeating tile
function Tiles({ id, size, children }: { id: string; size: number; children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  // Drawings keep their first size, so a new key redraws them when the window changes
  return (
    <Svg key={`${width}x${height}`} width="100%" height="100%">
      <Defs>
        <Pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">{children}</Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export function Page({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Tiles id="grid" size={20}>
          <Path d="M20 0H0V20" stroke={colors.line} strokeWidth={1} fill="none" />
        </Tiles>
      </View>
      <Sunlight />
      {/* A comfy reading width on tablets and unfolded phones */}
      <View style={{ flex: 1, width: "100%", maxWidth: wide ? undefined : 600, alignSelf: "center" }}>{children}</View>
      <View style={{ height: 20, opacity: 0.6 }}>
        <Tiles id="check" size={20}>
          <Path d="M0 0h10v10H0zM10 10h10v10H10z" fill={colors.marked} />
        </Tiles>
      </View>
    </View>
  );
}
