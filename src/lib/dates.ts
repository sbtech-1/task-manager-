import { format, isValid, parseISO, set } from "date-fns";
export const asDate = (value: string) => parseISO(value);
export function displayDate(value: string, pattern = "MMM d") {
  const date = asDate(value);
  return isValid(date) ? format(date, pattern) : "—";
}
export function relativeDate(days: number, hours = 17) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return set(date, {
    hours,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  }).toISOString();
}
export function isOverdue(
  task: { due: string; status: string },
  now = Date.now(),
) {
  return task.status !== "Complete" && asDate(task.due).getTime() < now;
}
