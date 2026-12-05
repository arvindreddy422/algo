export const PLAN_DAYS = 21;
export const PLAN_MILESTONES = [7, 14, 21] as const;
export const PLAN_ITEM_MAX = 20;

export type PlanBoard = {
  title: string;
  startDate: string | null;
};

export type PlanItem = {
  id: number;
  title: string;
  position: number;
};

export type PlanCheck = {
  itemId: number;
  day: number;
};

export type PlanNote = {
  day: number;
  note: string;
};

export type DayTone = "upcoming" | "complete" | "current" | "partial" | "missed" | "empty";

export function isPlanDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function todayString(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function parsePlanDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addPlanDays(value: string, days: number) {
  const date = parsePlanDate(value);
  date.setDate(date.getDate() + days);
  return todayString(date);
}

export function planDayIndex(startDate: string, today: string) {
  const start = parsePlanDate(startDate).getTime();
  const current = parsePlanDate(today).getTime();
  return Math.round((current - start) / 86_400_000) + 1;
}

export function planDate(startDate: string, day: number) {
  return addPlanDays(startDate, day - 1);
}

export function formatPlanDate(value: string) {
  return parsePlanDate(value).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatPlanDay(value: string) {
  return parsePlanDate(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function weekdayInitial(value: string) {
  return parsePlanDate(value).toLocaleDateString("en-GB", { weekday: "narrow" });
}

export function doneCount(checks: PlanCheck[], itemIds: number[], day: number) {
  return itemIds.filter((itemId) => checks.some((check) => check.itemId === itemId && check.day === day)).length;
}

export function completionFlags(itemIds: number[], checks: PlanCheck[], dayCount = PLAN_DAYS) {
  return Array.from({ length: dayCount }, (_, index) => {
    const day = index + 1;
    if (itemIds.length === 0) return false;
    return itemIds.every((itemId) => checks.some((check) => check.itemId === itemId && check.day === day));
  });
}

export function currentStreak(flags: boolean[], todayIndex: number) {
  if (todayIndex < 1) return 0;
  let end = Math.min(todayIndex, flags.length);
  if (todayIndex <= flags.length && !flags[todayIndex - 1]) end -= 1;
  let count = 0;
  for (let day = end; day >= 1; day -= 1) {
    if (!flags[day - 1]) break;
    count += 1;
  }
  return count;
}

export function bestStreak(flags: boolean[], todayIndex: number) {
  const last = Math.min(Math.max(todayIndex, 0), flags.length);
  let best = 0;
  let run = 0;
  for (let index = 0; index < last; index += 1) {
    run = flags[index] ? run + 1 : 0;
    if (run > best) best = run;
  }
  return best;
}

export function completedDayCount(flags: boolean[], todayIndex: number) {
  const last = Math.min(Math.max(todayIndex, 0), flags.length);
  let count = 0;
  for (let index = 0; index < last; index += 1) if (flags[index]) count += 1;
  return count;
}

export function nextMilestone(flags: boolean[], todayIndex: number) {
  const from = Math.max(todayIndex, 1);
  for (const day of PLAN_MILESTONES) {
    if (day < from || flags[day - 1]) continue;
    return day;
  }
  return null;
}

export function dayTone(day: number, todayIndex: number, itemCount: number, done: number): DayTone {
  const upcoming = todayIndex < 1 || day > todayIndex;
  if (upcoming) return "upcoming";
  if (itemCount > 0 && done === itemCount) return "complete";
  if (day === todayIndex) return "current";
  if (done > 0) return "partial";
  if (itemCount > 0) return "missed";
  return "empty";
}

export function cheerForDay(day: number) {
  if (day === 21) return "Day 21 is done. You finished the plan.";
  if (day === 14) return "Day 14 is done. Two weeks locked in.";
  if (day === 7) return "Day 7 is done. First week locked in.";
  return `Day ${day} is done.`;
}
