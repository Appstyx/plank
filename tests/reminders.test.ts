import { describe, expect, test } from "vitest";
import { reminderRecipient, remindersDue, reminderText } from "../lib/reminders";

const task = (due_on: string | null, status = "todo") => ({ due_on, status });

describe("when reminders fire", () => {
  test("the day before, on the day, then 1, 3 and 7 days late", () => {
    expect(remindersDue(task("2026-12-10"), "2026-12-08")).toEqual([]);
    expect(remindersDue(task("2026-12-10"), "2026-12-09")).toEqual(["day-before"]);
    expect(remindersDue(task("2026-12-10"), "2026-12-10")).toEqual(["due"]);
    expect(remindersDue(task("2026-12-10"), "2026-12-11")).toEqual(["late-1"]);
    expect(remindersDue(task("2026-12-10"), "2026-12-13")).toEqual(["late-3"]);
    expect(remindersDue(task("2026-12-10"), "2026-12-17")).toEqual(["late-7"]);
  });

  test("a missed day catches up with the latest reminder only", () => {
    expect(remindersDue(task("2026-12-10"), "2026-12-12")).toEqual(["late-1"]);
    expect(remindersDue(task("2026-12-10"), "2026-12-30")).toEqual(["late-7"]);
  });

  test("done tasks and tasks without a due date never remind", () => {
    expect(remindersDue(task("2026-12-10", "done"), "2026-12-10")).toEqual([]);
    expect(remindersDue(task(null), "2026-12-10")).toEqual([]);
  });
});

test("unassigned tasks remind whoever created them", () => {
  expect(reminderRecipient({ assignee_id: "a", created_by: "c" })).toBe("a");
  expect(reminderRecipient({ assignee_id: null, created_by: "c" })).toBe("c");
});

test("reminder subjects say how late the task is", () => {
  expect(reminderText("due", "Ship it")).toBe("“Ship it” is due today.");
  expect(reminderText("late-1", "Ship it")).toBe("“Ship it” is 1 day late.");
  expect(reminderText("late-3", "Ship it")).toBe("“Ship it” is 3 days late.");
});
