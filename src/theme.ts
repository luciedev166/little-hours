export const colors = {
  background: "#F9F8F3", // planner paper
  line: "#DCE7F3",       // grid lines
  card: "#FDFCF9",       // milk white
  soft: "#E9F0F8",
  accent: "#5F7FA8",     // dusty blue
  marked: "#B7CCE6",     // days with something recorded
  butter: "#FFF3D1",
  text: "#44516B",
  muted: "#66738C",
};

export const font = "ZenMaruGothic_500Medium";
export const bold = "ZenMaruGothic_700Bold";

export const cardStyle = {
  backgroundColor: colors.card,
  borderRadius: 12,
  borderWidth: 1.5,
  borderColor: "#B7CCE6",
  padding: 18,
  elevation: 2,
} as const;
