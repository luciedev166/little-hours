import { openDatabaseSync } from "expo-sqlite";
import { useEffect, useSyncExternalStore } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { isDark } from "../theme";

// Comfy weather. (The file keeps its old name so nothing else has to change.)
export const WEATHERS = ["snowy", "rainy", "windy"] as const;
export type Weather = (typeof WEATHERS)[number];

const db = openDatabaseSync("little-hours.db");
let weather = (db.getFirstSync<{ value: Weather }>(
  "SELECT value FROM settings WHERE key = 'weather'",
)?.value ?? "snowy") as Weather;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useWeather = () => useSyncExternalStore(subscribe, () => weather);
export function setWeather(next: Weather) {
  weather = next;
  db.runSync("INSERT OR REPLACE INTO settings VALUES ('weather', ?)", next);
  listeners.forEach((listener) => listener());
}

type Shape = "snow" | "rain" | "leaf" | "gust";
type LayerSpec = {
  shape: Shape;
  count: number;
  size: number;
  seconds: number;
  sway: number;
  opacity: number;
};
const layer = (
  shape: Shape,
  count: number,
  size: number,
  seconds: number,
  sway: number,
  opacity: number,
): LayerSpec => ({ shape, count, size, seconds, sway, opacity });

// Far things are small and slow, near ones are bigger
const LAYERS: Record<Weather, LayerSpec[]> = {
  snowy: [
    layer("snow", 22, 4, 30, 6, 0.6),
    layer("snow", 13, 7, 22, 12, 0.8),
    layer("snow", 6, 15, 17, 18, 0.9),
  ],
  rainy: [layer("rain", 26, 9, 2.8, 0, 0.45), layer("rain", 14, 17, 2, 0, 0.7)],
  windy: [
    layer("gust", 5, 70, 9, 8, 0.5),
    layer("leaf", 7, 9, 18, 24, 0.7),
    layer("leaf", 4, 15, 12, 36, 0.9),
  ],
};
const SKY = {
  snowy: ["#C5D9F2", "#46597F"],
  rainy: ["#AEBFD6", "#34405E"],
  windy: ["#CBE5E0", "#3D5A6B"],
};

function Bit({
  shape,
  x,
  y,
  size,
  color,
  turn,
}: {
  shape: Shape;
  x: number;
  y: number;
  size: number;
  color: string;
  turn: number;
}) {
  const place = { position: "absolute", left: x, top: y } as const;
  if (shape === "rain")
    return (
      <View
        style={[
          place,
          { width: 1.5, height: size, borderRadius: 1, backgroundColor: color },
        ]}
      />
    );
  if (shape === "gust")
    return (
      <View
        style={[
          place,
          { width: size, height: 1.5, borderRadius: 1, backgroundColor: color },
        ]}
      />
    );
  // Two round corners make a leaf
  if (shape === "leaf")
    return (
      <View
        style={[
          place,
          {
            width: size,
            height: size,
            borderTopLeftRadius: size,
            borderBottomRightRadius: size,
            backgroundColor: turn % 2 ? "#A8CC98" : color,
            transform: [{ rotate: `${turn * 47}deg` }],
          },
        ]}
      />
    );
  if (size < 10)
    return (
      <View
        style={[
          place,
          {
            width: size,
            height: size,
            borderRadius: size,
            backgroundColor: color,
          },
        ]}
      />
    );
  // Six little arms for the closest snowflakes
  return (
    <View style={[place, { width: size, height: size }]}>
      {["0deg", "60deg", "120deg"].map((rotate) => (
        <View
          key={rotate}
          style={{
            position: "absolute",
            top: size / 2 - 1,
            width: size,
            height: 2,
            borderRadius: 1,
            backgroundColor: color,
            transform: [{ rotate }],
          }}
        />
      ))}
    </View>
  );
}

function Layer({
  spec,
  index,
  color,
}: {
  spec: LayerSpec;
  index: number;
  color: string;
}) {
  const { shape, count, size, seconds, sway, opacity } = spec;
  const across = shape === "leaf" || shape === "gust"; // wind blows sideways
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!still)
      t.value = withRepeat(
        withTiming(1, { duration: seconds * 1000, easing: Easing.linear }),
        -1,
        false,
      );
  }, [t, seconds, still]);
  const move = useAnimatedStyle(() => {
    const along = t.value - 1;
    const wave = sway * Math.sin(2 * Math.PI * t.value);
    return {
      transform: [
        { translateX: across ? along * width : wave },
        { translateY: across ? wave : along * height },
      ],
    };
  });

  // Two copies, end to end, so it never runs out
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }, move]}>
      {[0, 1].map((copy) =>
        Array.from({ length: count }, (_, i) => {
          const spread = (i * 0.618 + index * 0.21) % 1;
          const even = ((i + 0.5) / count + index * 0.13) % 1;
          return (
            <Bit
              key={`${copy}-${i}`}
              shape={shape}
              size={size}
              color={color}
              turn={i}
              x={(across ? even + copy : spread) * width}
              y={(across ? spread : even + copy) * height}
            />
          );
        }),
      )}
    </Animated.View>
  );
}

export default function Sunlight() {
  const now = useWeather();
  const color = isDark
    ? now === "snowy"
      ? "#FFFFFF"
      : "#AFC4FF"
    : now === "rainy"
      ? "#7D9BC4"
      : "#9DB8DE";
  const sky = SKY[now][isDark ? 1 : 0];
  return (
    <View
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
      pointerEvents="none"
    >
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={sky} stopOpacity={0.55} />
            <Stop offset="0.6" stopColor={sky} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
      </Svg>
      {/* What gathers at the bottom */}
      <Svg
        width="100%"
        height={70}
        viewBox="0 0 100 70"
        preserveAspectRatio="none"
        style={{ position: "absolute", bottom: 20 }}
      >
        {now === "snowy" && (
          <>
            <Path
              d="M0 34Q18 8 40 30T75 26T100 20V70H0z"
              fill={isDark ? "#46597F" : "#DCE7F3"}
            />
            <Path
              d="M0 52Q25 30 52 50T100 42V70H0z"
              fill={isDark ? "#8EA3C8" : "#FFFFFF"}
            />
          </>
        )}
        {now === "rainy" && (
          <Path
            d="M4 60q14-10 28 0q-14 8-28 0zM55 64q20-12 40 0q-20 8-40 0z"
            fill={isDark ? "#46597F" : "#C5D6EC"}
          />
        )}
      </Svg>
      {LAYERS[now].map((spec, index) => (
        <Layer key={now + index} spec={spec} index={index} color={color} />
      ))}
    </View>
  );
}
