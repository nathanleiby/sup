import { colors } from "../colors";

/**
 * Deterministic 32-bit string hash (Java's String.hashCode), shifted into the
 * non-negative range so it can be used with `%`.
 */
export const hashStrToNum = (s: string): number => {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash + s.charCodeAt(i)) << 0;
  }
  return hash + 2147483647 + 1;
};

const SHADES = [5, 6, 7, 8, 9] as const;

/**
 * Map a tag name to a stable Mantine color, e.g. "work" -> "indigo.7".
 *
 * Tags have no stored color; the color is a pure function of the name so it is
 * consistent across devices without syncing anything. Trade-off: users can't
 * pick colors, and two tags can collide (6 hues x 5 shades = 30 buckets).
 */
export const tagToColor = (tag: string): string => {
  const h = hashStrToNum(tag) + 1;
  const c = colors[h % colors.length];
  const shade = SHADES[h % SHADES.length];
  return `${c}.${shade}`;
};

/** Split "indigo.7" into ["indigo", 7] for indexing `theme.colors`. */
export const tagToColorParts = (tag: string): [string, number] => {
  const [c, shade] = tagToColor(tag).split(".");
  return [c, parseInt(shade, 10)];
};
