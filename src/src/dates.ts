export function toDay(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function today() {
  return toDay(new Date());
}

// Weeks start on Monday
function monday(date: Date) {
  const result = new Date(date);
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}

// "2026-12-30" -> the Monday of that week. Uses today if no day is given.
export function weekStart(day?: string) {
  return toDay(monday(day ? new Date(`${day}T12:00:00`) : new Date()));
}

function addDays(date: Date, count: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + count);
  return result;
}

const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toChoice(date: Date) {
  return { label: names[date.getDay()], value: toDay(date) };
}

// Monday to Sunday of this week
export function weekDays() {
  const start = monday(new Date());
  return [0, 1, 2, 3, 4, 5, 6].map((i) => toChoice(addDays(start, i)));
}

// Today and the six days after it
export function nextDays() {
  return [0, 1, 2, 3, 4, 5, 6].map((i) => toChoice(addDays(new Date(), i)));
}
