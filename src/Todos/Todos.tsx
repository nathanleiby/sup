import { TodoItem, db } from "../db";
import { useLiveQuery } from "../dexie-react-hooks";

import type { MRT_ColumnDef } from "mantine-react-table";
import { MantineReactTable } from "mantine-react-table";

import { Badge, Button, Checkbox, Group, Stack, Tooltip } from "@mantine/core";
import { format, formatDistance } from "date-fns";
import { useLocalStorage } from "@mantine/hooks";
import { Fragment, useMemo } from "react";
import { NavLink } from "react-router-dom";
import { CheckboxStarIcon } from "./CheckboxStarIcon";
import { tagToColor } from "./tagColor";
import { TodoFilterBar } from "./TodoFilterBar";
import {
  DEFAULT_TODO_FILTER,
  TodoFilter,
  filterTodos,
  parseTodoFilter,
  toggleTag,
  uniqueTags,
} from "./todoFilters";

export function Todos() {
  const data = useLiveQuery(() =>
    db.todos.orderBy("created_at").reverse().toArray()
  );

  // Per-device for now. Syncing it via Dexie needs a schema bump, which
  // should be tested against a dev Dexie Cloud DB first (tech debt T2).
  const [filter, setFilter] = useLocalStorage<TodoFilter>({
    key: "sup.todos.filter",
    defaultValue: DEFAULT_TODO_FILTER,
    getInitialValueInEffect: false,
    deserialize: parseTodoFilter,
  });

  const columns = useMemo<MRT_ColumnDef<TodoItem>[]>(
    () => [
      {
        header: "Is Complete",
        accessorKey: "isComplete",
        size: 40,
        maxSize: 100,
        enableSorting: true,
        sortingFn: "basic",
        Cell: ({ row }) => (
          <Checkbox
            checked={row.original.isComplete}
            onChange={(e) =>
              db
                .updateTodo(row.original.id!, { isComplete: e.target.checked })
                .catch(console.error)
            }
          />
        ),
      },
      {
        header: "Is Starred",
        accessorKey: "isStarred",
        size: 40,
        maxSize: 100,
        enableSorting: true,
        sortingFn: "basic",
        Cell: ({ cell }) => {
          return (
            <Group>
              <Checkbox
                icon={CheckboxStarIcon}
                checked={cell.getValue<boolean>()}
                // Bug fix: this used to reference an undefined `record`
                // variable (hidden by @ts-ignore), so starring from the list threw.
                onChange={(e) =>
                  db
                    .updateTodo(cell.row.original.id!, {
                      isStarred: e.target.checked,
                    })
                    .catch(console.error)
                }
              />
            </Group>
          );
        },
      },
      {
        header: "Summary",
        // Sort on the string; render as a link. (accessorFn used to return JSX,
        // which made sorting by summary meaningless.)
        accessorKey: "summary",
        Cell: ({ row }) => (
          <NavLink to={`/todos/${row.original.id}`}>
            {row.original.summary}
          </NavLink>
        ),
        enableSorting: true,
      },
      {
        header: "Tags",
        accessorKey: "tags",
        enableSorting: true,
        sortingFn: "basic",
        sortUndefined: 1,
        Cell: ({ cell }) => {
          const tags = cell.getValue<string[] | undefined>() ?? [];
          return tags.map((t, idx) => {
            return (
              <Fragment key={idx}>
                <Tooltip label="Filter by tag" openDelay={500}>
                  <Badge
                    color={tagToColor(t)}
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      setFilter((prev) => ({
                        ...prev,
                        tags: toggleTag(prev.tags, t),
                      }))
                    }
                  >
                    {t}
                  </Badge>
                </Tooltip>{" "}
              </Fragment>
            );
          });
        },
      },
      {
        header: "Due Date",
        accessorKey: "dueDate",
        enableSorting: true,
        sortingFn: "datetime",
        sortUndefined: 1,
        Cell: ({ cell }) => {
          const value = cell.getValue<Date | undefined>();
          if (!value) return;
          const distance = formatDistance(value, new Date(), {
            addSuffix: true,
          });
          const actualDate = format(value, "yyyy-MM-dd");
          return `${actualDate} (${distance})`;
        },
      },
      {
        header: "Notes",
        accessorKey: "notes",
      },
      {
        header: "Created At",
        accessorKey: "created_at",
        enableSorting: true,
        sortingFn: "datetime",
        sortUndefined: 1,
        Cell: ({ cell }) => {
          const value = cell.getValue<Date | undefined>();
          if (!value) return;
          return formatDistance(value, new Date(), {
            addSuffix: true,
          });
        },
      },
    ],
    [setFilter]
  );

  if (!data) {
    return null;
  }

  const filteredData = filterTodos(data, filter);

  return (
    <Stack>
      <Group grow>
        <TodoFilterBar
          filter={filter}
          onChange={setFilter}
          allTags={uniqueTags(data)}
          shownCount={filteredData.length}
          totalCount={data.length}
        />
        <Group position="right">
          <NavLink to="/todos/create">
            <Button>Add Todo (+)</Button>
          </NavLink>
        </Group>
      </Group>

      <MantineReactTable
        columns={columns}
        data={filteredData}
        enableColumnActions={false}
        initialState={{ density: "xs" }}
        enableHiding
        enableDensityToggle={false}
        enableFullScreenToggle={false}
        enablePagination={false}
      />
    </Stack>
  );
}
