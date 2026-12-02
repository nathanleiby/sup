import { Button, Group, MultiSelect, Switch, Text } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { DEFAULT_TODO_FILTER, TodoFilter, isFilterActive } from "./todoFilters";
import { TagSelectItem, TagValue } from "./Value";

interface TodoFilterBarProps {
  filter: TodoFilter;
  onChange: (filter: TodoFilter) => void;
  /** Every tag in use, for the tag picker. */
  allTags: string[];
  shownCount: number;
  totalCount: number;
}

/** Tag (AND) + hide-completed filters for the Todos table. */
export function TodoFilterBar({
  filter,
  onChange,
  allTags,
  shownCount,
  totalCount,
}: TodoFilterBarProps) {
  return (
    <Group position="left">
      <MultiSelect
        aria-label="Filter by tag"
        placeholder="Filter by tag"
        icon={<IconSearch size={14} stroke={1.5} />}
        value={filter.tags}
        valueComponent={TagValue}
        itemComponent={TagSelectItem}
        onChange={(tags) => onChange({ ...filter, tags })}
        data={allTags}
        searchable
        clearable
      />
      <Switch
        label="Hide completed todos"
        checked={filter.hideCompleted}
        onChange={(e) =>
          onChange({ ...filter, hideCompleted: e.currentTarget.checked })
        }
      />
      <Text size="sm" c="dimmed">
        {shownCount} of {totalCount} todos
      </Text>
      {isFilterActive(filter) && (
        <Button
          variant="subtle"
          size="xs"
          onClick={() => onChange(DEFAULT_TODO_FILTER)}
        >
          Reset filters
        </Button>
      )}
    </Group>
  );
}
