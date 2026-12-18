import { describe, expect, test } from "vitest";
import { can, canArchiveProject, canRemoveMember } from "../lib/permissions";

describe("roles", () => {
  test("members work on projects and tasks but don't manage people", () => {
    expect(can("member", "task.edit")).toBe(true);
    expect(can("member", "project.create")).toBe(true);
    expect(can("member", "project.archive")).toBe(false);
    expect(can("member", "member.invite")).toBe(false);
    expect(can("member", "member.remove")).toBe(false);
  });

  test("owners can do everything", () => {
    for (const action of ["project.archive", "member.invite", "member.remove", "task.comment"] as const) {
      expect(can("owner", action)).toBe(true);
    }
  });
});

describe("removing members", () => {
  test("an owner can remove members and other owners", () => {
    expect(canRemoveMember("owner", { role: "member" }, 1)).toBe(true);
    expect(canRemoveMember("owner", { role: "owner" }, 2)).toBe(true);
  });

  test("the last owner can't be removed, not even by themselves", () => {
    expect(canRemoveMember("owner", { role: "owner" }, 1)).toBe(false);
  });

  test("members can't remove anyone", () => {
    expect(canRemoveMember("member", { role: "member" }, 1)).toBe(false);
  });
});

describe("archiving and deleting projects", () => {
  test("owners archive any project, members only the ones they started", () => {
    expect(canArchiveProject("owner", { created_by: "someone" }, "me")).toBe(true);
    expect(canArchiveProject("member", { created_by: "me" }, "me")).toBe(true);
    expect(canArchiveProject("member", { created_by: "someone" }, "me")).toBe(false);
  });

  test("projects from before creators were recorded are for owners to archive", () => {
    expect(canArchiveProject("member", { created_by: null }, "me")).toBe(false);
    expect(canArchiveProject("owner", { created_by: null }, "me")).toBe(true);
  });

  test("only owners delete projects", () => {
    expect(can("owner", "project.delete")).toBe(true);
    expect(can("member", "project.delete")).toBe(false);
  });
});
