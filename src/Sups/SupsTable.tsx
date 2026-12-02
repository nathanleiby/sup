import { db, Entry } from "../db";
import { useLiveQuery } from "../dexie-react-hooks";

import { Button, Group, Stack } from "@mantine/core";
import { formatRelative } from "date-fns";
import { DataTable, DataTableSortStatus } from "mantine-datatable";
import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";

interface SupTableProps {
  data: Entry[];
}

export function SupTable({ data }: SupTableProps) {
  const [sortStatus, setSortStatus] = useState<DataTableSortStatus>({
    columnAccessor: "timestamp",
    direction: "desc",
  });
  const records = useMemo(() => {
    const key = sortStatus.columnAccessor as keyof Entry;
    const dir = sortStatus.direction === "desc" ? -1 : 1;
    return [...data].sort((a, b) => {
      const av = a[key] ?? "";
      const bv = b[key] ?? "";
      return av < bv ? -dir : av > bv ? dir : 0;
    });
  }, [sortStatus, data]);

  return (
    <Stack>
      <Group position="right">
        <NavLink to="/sups/create">
          <Button>Add Sup (+)</Button>
        </NavLink>
      </Group>
      <DataTable
        withBorder
        withColumnBorders
        striped
        records={records}
        minHeight={records.length === 0 ? 200 : undefined}
        columns={[
          {
            accessor: "id",
            render: (record) => {
              return <NavLink to={`/sups/${record.id}`}>{record.id}</NavLink>;
            },
          },
          {
            accessor: "timestamp",
            render: (record) => {
              return formatRelative(record.timestamp, new Date());
            },
            sortable: true,
          },
          { accessor: "summary" },
          { accessor: "notes" },
          {
            accessor: "todo_id",
            render: (record) => {
              return record.todo_id ? (
                // Bug fix: link text used to show the sup's id, not the todo's.
                <NavLink to={`/todos/${record.todo_id}`}>{record.todo_id}</NavLink>
              ) : null;
            },
            sortable: true,
          },
        ]}
        sortStatus={sortStatus}
        onSortStatusChange={setSortStatus}
      />
    </Stack>
  );
}

export default function Sups() {
  const results = useLiveQuery(() =>
    db.sups.orderBy("timestamp").reverse().limit(100).toArray()
  );
  if (!results) {
    return null;
  }

  return <SupTable data={results || []} />;
}
