import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";
import { Mood } from "../mood";
import { colors, isDark } from "../theme";

const ink = "#55607A";
const fur = "#FFF8F0";
const shade = "#C9BBAE";
const line = { stroke: ink, strokeWidth: 2.5, fill: "none", strokeLinecap: "round" } as const;

export default function Cat({ mood, width, plant, onlyPlant }: { mood: Mood; width: number; plant?: boolean; onlyPlant?: boolean }) {
  const level = (value: number | null) => (value === null ? 0 : Math.round(value));
  const face = level(mood.mental);
  const body = level(mood.physical);
  const goal = level(mood.goals);
  const eyes =
    face <= 2 ? "M62 68h12M96 68h12" // sleepy
    : face === 3 ? "M68 66v5M102 66v5" // calm
    : "M62 70q6-8 12 0M96 70q6-8 12 0"; // happy
  const mouth = face === 5 ? "M76 79q9 16 18 0z" : face === 4 ? "M76 80q4.500 7 9 0q4.500 7 9 0" : "M80 82q5 4 10 0";
  const paws = body === 4 ? [[48, 66], [122, 66]] : [[68, 140], [102, 140]];

  return (
    <Svg width={width} height={width * (onlyPlant ? 96 / 48 : 160 / (plant ? 220 : 170))} viewBox={onlyPlant ? "170 60 48 96" : `0 0 ${plant ? 220 : 170} 160`}>
      <Ellipse cx="85" cy="150" rx={body === 5 ? 30 : 56} ry="6" fill={colors.line} />
      {isDark && !onlyPlant && <Path d="M22 8a14 14 0 1 0 12 22a11 11 0 0 1-12-22z" fill="#FFE7A8" />}
      <G y={body === 5 ? -16 : 0}>
        <Path d="M122 132c34 4 36-30 20-40" stroke={shade} strokeWidth="11" fill="none" strokeLinecap="round" />
        <Ellipse cx="85" cy="118" rx="42" ry="32" fill={fur} stroke={shade} strokeWidth="2" />
        <Path d="M46 52L44 14l32 20zM124 52l2-38-32 20z" fill={shade} />
        <Ellipse cx="85" cy="68" rx="47" ry="40" fill={fur} stroke={shade} strokeWidth="2" />
        <Path d={eyes} {...line} />
        <Path d={mouth} {...line} fill={face === 5 ? "#F5A9A9" : "none"} />
        <Circle cx="57" cy="80" r="6" fill="#F5C6C6" />
        <Circle cx="113" cy="80" r="6" fill="#F5C6C6" />
        {body <= 2 ? (
          <>
            <Path d="M38 148q-4-52 30-52l17 10 17-10q34 0 30 52z" fill="#A9C1E0" />
            <Path d="M50 124h70M46 138h78" stroke="#E9F0F8" strokeWidth="4" />
          </>
        ) : (
          paws.map(([x, y]) => <Ellipse key={x} cx={x} cy={y} rx="11" ry="9" fill={fur} stroke={shade} strokeWidth="2" />)
        )}
      </G>
      {body === 5 && <Path d="M32 142l-10 8M138 142l10 8M85 142v10" {...line} stroke="#8FACD3" />}
      {(plant || onlyPlant) && (
        <G>
          <Path d={goal >= 3 ? "M194 130V88" : "M194 130v-16"} stroke="#7FA870" strokeWidth="4" />
          {goal > 0 && <Path d="M194 116q-18 0-18-14 18-2 18 14q0-16 18-14 0 14-18 14" fill="#A8CC98" />}
          {goal === 4 && <Circle cx="194" cy="84" r="9" fill="#F4C2C2" />}
          {goal === 5 && (
            <>
              {[[194, 72], [207, 82], [202, 96], [186, 96], [181, 82]].map(([x, y]) => <Circle key={x + y} cx={x} cy={y} r="9" fill="#A9C1E0" />)}
              <Circle cx="194" cy="85" r="8" fill="#FFE7A8" />
            </>
          )}
          <Path d="M176 128h36l-5 24h-26z" fill="#D9A58B" />
        </G>
      )}
    </Svg>
  );
}
