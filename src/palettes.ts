// The colours of every theme, by day and by night
const light = {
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
export type Colors = typeof light;

const night: Colors = {
  background: "#1C2338",
  line: "#2A3452",
  card: "#242D47",
  soft: "#2E3956",
  accent: "#9DB8DE",
  marked: "#46597F",
  butter: "#4A4330",
  text: "#F3EEDF",
  muted: "#AEB8CF",
};

export type Palette = "blue" | "honey" | "sage" | "peach" | "lavender" | "starlight";

export const PALETTES: Record<Palette, { light: Colors; night: Colors }> = {
  blue: { light, night },
  honey: {
    light: {
      background: "#FBF8EC",
      line: "#EFE6C8",
      card: "#FEFCF5",
      soft: "#F7F0D9",
      accent: "#836427",
      marked: "#E3D19A",
      butter: "#FFF3D1",
      text: "#574A2E",
      muted: "#716341",
    },
    night: {
      background: "#29241A",
      line: "#3D3626",
      card: "#352F21",
      soft: "#453D2B",
      accent: "#E6C878",
      marked: "#6F5F36",
      butter: "#4A4330",
      text: "#F5EEDC",
      muted: "#CDC1A2",
    },
  },
  sage: {
    light: {
      background: "#F7F8F1",
      line: "#DDE8D8",
      card: "#FCFDF9",
      soft: "#E9F1E5",
      accent: "#567A5D",
      marked: "#BBD3B7",
      butter: "#FFF3D1",
      text: "#44543F",
      muted: "#63735D",
    },
    night: {
      background: "#1C2822",
      line: "#2A3A31",
      card: "#24332B",
      soft: "#2E4036",
      accent: "#A3CBA8",
      marked: "#48664F",
      butter: "#4A4330",
      text: "#F3EEDF",
      muted: "#B0C2B3",
    },
  },
  peach: {
    light: {
      background: "#FBF6F0",
      line: "#F3E0D3",
      card: "#FEFBF7",
      soft: "#FAECE2",
      accent: "#A06145",
      marked: "#EBC4AC",
      butter: "#FFF3D1",
      text: "#5E473C",
      muted: "#7C6356",
    },
    night: {
      background: "#2E211E",
      line: "#43312B",
      card: "#3A2A25",
      soft: "#4A3730",
      accent: "#E8B598",
      marked: "#7A5546",
      butter: "#4A4330",
      text: "#F5EBDF",
      muted: "#D0B9AC",
    },
  },
  lavender: {
    light: {
      background: "#F8F6FB",
      line: "#E5DFF1",
      card: "#FDFCFE",
      soft: "#EFEAF7",
      accent: "#7563A2",
      marked: "#CDC1E5",
      butter: "#FFF3D1",
      text: "#4C4566",
      muted: "#6B6385",
    },
    night: {
      background: "#241F38",
      line: "#352E50",
      card: "#2D2746",
      soft: "#3B3459",
      accent: "#C2B2EB",
      marked: "#5C5086",
      butter: "#4A4330",
      text: "#F3EEDF",
      muted: "#BDB4D2",
    },
  },
  starlight: {
    light: {
      background: "#F6F5FA",
      line: "#DEDFEF",
      card: "#FCFCFE",
      soft: "#E9EAF5",
      accent: "#4F5796",
      marked: "#B9BEE0",
      butter: "#FFEFC0",
      text: "#3A3F66",
      muted: "#62678C",
    },
    night: {
      background: "#11142B",
      line: "#20254A",
      card: "#191D3A",
      soft: "#262C55",
      accent: "#F2D58A",
      marked: "#454D86",
      butter: "#4A4330",
      text: "#F5F0DF",
      muted: "#AFB4D6",
    },
  },
};
