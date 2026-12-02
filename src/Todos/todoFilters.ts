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
      filter.tags.every((t) => todo.tags.includes(t))
  );
}

/** All distinct tags across `todos`, sorted alphabetically. */
export function uniqueTags(todos: TodoItem[]): string[] {
  return [...new Set(todos.flatMap((t) => t.tags ?? []))].sort();
}

/** Add `tag` to the selection if absent, remove it if present. */
export function toggleTag(selected: string[], tag: string): string[] {
  return selected.includes(tag)
    ? selected.filter((t) => t !== tag)
    : [...selected, tag];
}
