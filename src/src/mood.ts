import { RATINGS } from "./entries";
import { lastDays } from "./records";

// Average of the days with ratings in the last 7 days, or null if none
export function weekMood() {
  const days = lastDays(7);
  const [physical, mental, goals] = RATINGS.map((key) => {
    const values = days.flatMap((d) => d[key] ?? []);
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  });
  return { physical, mental, goals };
}
export type Mood = ReturnType<typeof weekMood>;
