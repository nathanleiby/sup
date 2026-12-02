import { TodoItem } from "../db";

export interface TodoFilter {
  /** Todo must have ALL of these tags (AND semantics). Empty = no tag filter. */
  tags: string[];
  /** When true, completed todos are excluded. */
  hideCompleted: boolean;
}

/** Apply the Todos-page filter bar to a list of todos. Order is preserved. */
export function filterTodos(todos: TodoItem[], filter: TodoFilter): TodoItem[] {
  return todos.filter(
    (todo) =>
      (!filter.hideCompleted || !todo.isComplete) &&
      filter.tags.every((t) => (todo.tags ?? []).includes(t))
  );
}

/** All distinct tags across `todos`, sorted alphabetically. */
export function uniqueTags(todos: TodoItem[]): string[] {
  return [...new Set(todos.flatMap((t) => cleanTags(t.tags ?? [])))].sort();
}

/** Canonical form of a user-typed tag: surrounding whitespace removed. */
export function normalizeTag(tag: string): string {
  return tag.trim();
}

/** Normalize, drop empties and dedupe a tag list, preserving order. */
export function cleanTags(tags: string[]): string[] {
  return [...new Set(tags.map(normalizeTag).filter(Boolean))];
}

/**
 * Whether the tag picker should offer "add new tag: <query>". False for blank
 * queries and for queries that (after trimming, case-insensitively) match an
 * existing tag, so "  " and " Work" don't create junk or near-duplicate tags.
 */
export function shouldCreateTag(query: string, existing: string[]): boolean {
  const q = normalizeTag(query).toLowerCase();
  return q !== "" && !existing.some((t) => t.toLowerCase() === q);
}

/** Add `tag` to the selection if absent, remove it if present. */
export function toggleTag(selected: string[], tag: string): string[] {
  return selected.includes(tag)
    ? selected.filter((t) => t !== tag)
    : [...selected, tag];
}

/** What the Todos page shows on first load: open todos, any tag. */
export const DEFAULT_TODO_FILTER: TodoFilter = {
  tags: [],
  hideCompleted: true,
};

/** True when `filter` differs from the default, i.e. "Reset" would do something. */
export function isFilterActive(filter: TodoFilter): boolean {
  return (
    filter.tags.length > 0 ||
    filter.hideCompleted !== DEFAULT_TODO_FILTER.hideCompleted
  );
}

/**
 * Parse a TodoFilter persisted as JSON (e.g. in localStorage). Anything
 * missing or malformed falls back to DEFAULT_TODO_FILTER field by field, so a
 * corrupt or older stored value can never break the Todos page.
 */
export function parseTodoFilter(raw: string | null | undefined): TodoFilter {
  let value: unknown;
  try {
    value = raw ? JSON.parse(raw) : undefined;
  } catch {
    value = undefined;
  }
  const obj =
    typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)
      : {};
  return {
    tags: Array.isArray(obj.tags)
      ? cleanTags(obj.tags.filter((t): t is string => typeof t === "string"))
      : DEFAULT_TODO_FILTER.tags,
    hideCompleted:
      typeof obj.hideCompleted === "boolean"
        ? obj.hideCompleted
        : DEFAULT_TODO_FILTER.hideCompleted,
  };
}
