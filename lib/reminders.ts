// When a task with a due date reminds someone: the day before, on the day, then 1, 3 and 7 days late. Then it stops.
export type ReminderKind = "day-before" | "due" | "late-1" | "late-3" | "late-7";

const schedule: [ReminderKind, number][] = [
  ["day-before", -1],
  ["due", 0],
  ["late-1", 1],
  ["late-3", 3],
  ["late-7", 7],
];

const day = 86_400_000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / day);

// Dates are calendar days (YYYY-MM-DD), so a reminder fires once per day at most.
export function remindersDue(task: { due_on: string | null; status: string }, today: string): ReminderKind[] {
  if (!task.due_on || task.status === "done") return [];
  const offset = daysBetween(task.due_on, today);
  // A job that missed a day catches up with the latest reminder only, not every one it skipped.
  const passed = schedule.filter(([, at]) => at <= offset);
  return passed.length ? [passed[passed.length - 1][0]] : [];
}

// The assignee gets the reminder; a task nobody is assigned to reminds whoever created it.
export function reminderRecipient(task: { assignee_id: string | null; created_by: string }): string {
  return task.assignee_id ?? task.created_by;
}

export function reminderText(kind: ReminderKind, title: string): string {
  if (kind === "day-before") return `“${title}” is due tomorrow.`;
  if (kind === "due") return `“${title}” is due today.`;
  const late = Number(kind.slice(5));
  return `“${title}” is ${late} ${late === 1 ? "day" : "days"} late.`;
}
