import { describe, expect, it } from "vitest";
import { colors } from "../colors";
import { hashStrToNum, tagToColor, tagToColorParts } from "./tagColor";

describe("hashStrToNum", () => {
  it("is deterministic and non-negative", () => {
    for (const s of ["", "a", "work", "🔥 urgent", "x".repeat(10_000)]) {
      expect(hashStrToNum(s)).toBe(hashStrToNum(s));
      expect(hashStrToNum(s)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("tagToColor", () => {
  it("returns '<mantine color>.<shade 5-9>'", () => {
    for (const tag of ["work", "home", "health", "", "a b c"]) {
      const [c, shade] = tagToColorParts(tag);
      expect(colors).toContain(c);
      expect(shade).toBeGreaterThanOrEqual(5);
      expect(shade).toBeLessThanOrEqual(9);
    }
  });

  // Colors are derived, not stored. If this snapshot changes, every user's
  // tags change color, so treat a diff here as a product decision.
  it("is stable for known tags", () => {
    expect(
      Object.fromEntries(["work", "home", "health", "errands"].map((t) => [t, tagToColor(t)]))
    ).toMatchInlineSnapshot(`
      {
        "errands": "lime.8",
        "health": "grape.8",
        "home": "indigo.9",
        "work": "blue.5",
      }
    `);
  });
});
