import { Text, Timeline } from "@mantine/core";
import { IconGitBranch } from "@tabler/icons-react";
import { format, formatRelative } from "date-fns";
import { Fragment } from "react";
import { NavLink } from "react-router-dom";
import { Entry, db } from "./db";
import { useLiveQuery } from "./dexie-react-hooks";

export const DailyTimeline = () => {
  const allSups = useLiveQuery(() => {
    return db.sups.reverse().sortBy("timestamp");
  });
  if (!allSups) {
    return null;
  }

  // Group by calendar day. `allSups` is newest-first and Map preserves
  // insertion order, so days render newest-first too.
  const supsByDate = new Map<string, Entry[]>();
  for (const s of allSups) {
    const day = format(s.timestamp, "EEE, MMM d, yyyy");
    supsByDate.set(day, [...(supsByDate.get(day) ?? []), s]);
  }

  return (
    <>
      {[...supsByDate].map(([supsDate, sups]) => {
        return (
          <Fragment key={supsDate}>
            <Text mb="md" size={24}>
              {supsDate}
            </Text>
            <SingleTimeline sups={sups} />
            <Text mb="md" />
          </Fragment>
        );
      })}
    </>
  );
};

const SingleTimeline = (props: { sups: Entry[] }) => {
  return (
    <Timeline active={1} bulletSize={24} lineWidth={2}>
      {props.sups.map((sup, supIdx) => {
        return (
          <Timeline.Item
            bullet={<IconGitBranch size={12} />}
            title={sup.summary}
            key={supIdx}
          >
            <Text color="dimmed" size="sm">
              {sup.notes}{" "}
              <Text variant="link" component="span" inherit>
                <NavLink to={`/sups/${sup.id}`}>{sup.id}</NavLink>
              </Text>{" "}
            </Text>
            <Text size="xs" mt={4}>
              {formatRelative(sup.timestamp, new Date())}
            </Text>
          </Timeline.Item>
        );
      })}
    </Timeline>
  );
};
