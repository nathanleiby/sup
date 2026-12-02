import { describe, expect, it } from "vitest";
import { newSupForTodoUrl } from "./supLinks";

const parse = (url: string) => {
  const [path, qs] = url.split("?");
  return { path, params: Object.fromEntries(new URLSearchParams(qs)) };
};

describe("newSupForTodoUrl", () => {
  it("prefills todo_id and a 'Working on' summary", () => {
    expect(parse(newSupForTodoUrl({ id: "t1", summary: "Write docs" }))).toEqual({
      path: "/sups/create",
      params: { todo_id: "t1", summary: 'Working on "Write docs"' },
    });
  });
  it("truncates long summaries", () => {
    const { params } = parse(newSupForTodoUrl({ id: "t1", summary: "x".repeat(50) }));
    expect(params.summary).toBe(`Working on "${"x".repeat(30)}..."`);
  });
  it("survives URL-special characters (regression)", () => {
    const summary = "R&D: fix #42 ?now";
    const { params } = parse(newSupForTodoUrl({ id: "t1", summary }));
    expect(params.summary).toBe(`Working on "${summary}"`);
    expect(params.todo_id).toBe("t1");
  });
});
