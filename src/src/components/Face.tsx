import Svg, { Circle, Path } from "react-native-svg";

const fills = ["#F4C2C2", "#F9D5B5", "#FFEBA8", "#CFE8C4", "#BFD8F5"];
const mouths = [24, 22.5, 21, 19, 17]; // y of the corners, sad to happy
const curves = [17, 19, 21, 26, 30];

export default function Face({ value, size = 38, faded }: { value: number; size?: number; faded?: boolean }) {
  const i = Math.min(4, Math.max(0, Math.round(value) - 1));
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" opacity={faded ? 0.4 : 1}>
      <Circle cx="16" cy="16" r="15" fill={fills[i]} />
      <Circle cx="11" cy="13" r="1.8" fill="#44516B" />
      <Circle cx="21" cy="13" r="1.8" fill="#44516B" />
      <Path d={`M10 ${mouths[i]}Q16 ${curves[i]} 22 ${mouths[i]}`} stroke="#44516B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </Svg>
  );
}
