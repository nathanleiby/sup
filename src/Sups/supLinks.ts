const MAX_SUMMARY_PREVIEW = 30;

/**
 * Link to the "Add Sup" form, prefilled from a todo: links the sup to the todo
 * and suggests a summary like `Working on "Write the quarterly…"`.
 *
 * Values are URL-encoded, so todo summaries containing `&`, `#`, `?` etc. are
 * safe. (They previously broke the link.)
 */
export function newSupForTodoUrl(todo: { id: string; summary: string }): string {
  const preview =
    todo.summary.length > MAX_SUMMARY_PREVIEW
      ? `${todo.summary.substring(0, MAX_SUMMARY_PREVIEW)}...`
      : todo.summary;
  const params = new URLSearchParams({
    todo_id: todo.id,
    summary: `Working on "${preview}"`,
  });
  return `/sups/create?${params.toString()}`;
}
