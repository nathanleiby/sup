import { describe, expect, it } from "vitest";
import { TodoItem } from "../db";
import {
  DEFAULT_TODO_FILTER,
  cleanTags,
  filterTodos,
  isFilterActive,
  parseTodoFilter,
  shouldCreateTag,
  toggleTag,
  uniqueTags,
} from "./todoFilters";

const todo = (
  summary: string,
  tags: string[],
  isComplete = false
): TodoItem => ({
  id: summary,
  summary,
  tags,
  isComplete,
  notes: "",
  isStarred: false,
  created_at: new Date(0),
});

const todos = [
  todo("a", ["work", "urgent"]),
  todo("b", ["work"]),
  todo("c", ["home"], true),
  todo("d", []),
];
const ids = (xs: TodoItem[]) => xs.map((t) => t.id);

describe("filterTodos", () => {
  it("no filter returns everything, in order", () => {
    expect(ids(filterTodos(todos, { tags: [], hideCompleted: false }))).toEqual(
      ["a", "b", "c", "d"]
    );
  });
  it("hides completed", () => {
    expect(ids(filterTodos(todos, { tags: [], hideCompleted: true }))).toEqual([
      "a",
      "b",
      "d",
    ]);
  });
  it("tag filter uses AND semantics", () => {
    expect(
      ids(filterTodos(todos, { tags: ["work"], hideCompleted: false }))
    ).toEqual(["a", "b"]);
    expect(
      ids(
        filterTodos(todos, { tags: ["work", "urgent"], hideCompleted: false })
      )
    ).toEqual(["a"]);
    expect(
      ids(filterTodos(todos, { tags: ["work", "home"], hideCompleted: false }))
    ).toEqual([]);
  });
  it("tolerates legacy rows with missing tags", () => {
    const legacy = { ...todo("x", []), tags: undefined as unknown as string[] };
    expect(
      ids(filterTodos([legacy], { tags: [], hideCompleted: false }))
    ).toEqual(["x"]);
    expect(
      ids(filterTodos([legacy], { tags: ["work"], hideCompleted: false }))
    ).toEqual([]);
  });
  it("combines tag filter and hideCompleted", () => {
    expect(
      ids(filterTodos(todos, { tags: ["home"], hideCompleted: true }))
    ).toEqual([]);
  });
});

describe("uniqueTags", () => {
  it("dedupes and sorts", () => {
    expect(uniqueTags(todos)).toEqual(["home", "urgent", "work"]);
  });
  it("tolerates legacy rows with missing tags", () => {
    expect(
      uniqueTags([{ ...todo("x", []), tags: undefined as unknown as string[] }])
    ).toEqual([]);
  });
  it("ignores blank and padded tags", () => {
    expect(uniqueTags([todo("x", ["", "  ", " work", "work"])])).toEqual([
      "work",
    ]);
  });
});

describe("cleanTags", () => {
  it("trims, drops empties, dedupes, keeps order", () => {
    expect(cleanTags([" b", "", "a", "b ", "   "])).toEqual(["b", "a"]);
  });
});

describe("shouldCreateTag", () => {
  it("rejects blank queries", () => {
    expect(shouldCreateTag("", [])).toBe(false);
    expect(shouldCreateTag("   ", [])).toBe(false);
  });
  it("rejects trimmed, case-insensitive duplicates", () => {
    expect(shouldCreateTag(" Work ", ["work"])).toBe(false);
  });
  it("accepts new tags", () => {
    expect(shouldCreateTag("home", ["work"])).toBe(true);
  });
});

describe("toggleTag", () => {
  it("adds then removes", () => {
    expect(toggleTag(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleTag(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("isFilterActive", () => {
  it("is false for the default filter", () => {
    expect(isFilterActive(DEFAULT_TODO_FILTER)).toBe(false);
  });
  it("is true when tags are selected or completed todos are shown", () => {
    expect(isFilterActive({ ...DEFAULT_TODO_FILTER, tags: ["work"] })).toBe(
      true
    );
    expect(
      isFilterActive({ ...DEFAULT_TODO_FILTER, hideCompleted: false })
    ).toBe(true);
  });
});

describe("parseTodoFilter", () => {
  it("round-trips a valid filter", () => {
    const f = { tags: ["work"], hideCompleted: false };
    expect(parseTodoFilter(JSON.stringify(f))).toEqual(f);
  });
  it("falls back to the default for missing or corrupt input", () => {
    for (const raw of [null, undefined, "", "not json", "42", "null", "[]"]) {
      expect(parseTodoFilter(raw)).toEqual(DEFAULT_TODO_FILTER);
    }
  });
  it("repairs individual bad fields", () => {
    expect(
      parseTodoFilter(
        JSON.stringify({ tags: ["a", 1, " ", " b"], hideCompleted: "yes" })
      )
    ).toEqual({ tags: ["a", "b"], hideCompleted: true });
  });
});
