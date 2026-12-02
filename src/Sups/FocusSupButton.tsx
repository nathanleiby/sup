import { Button, Modal } from "@mantine/core";
import { useState } from "react";
import { db } from "../db";
import { useLiveQuery } from "../dexie-react-hooks";
import SupBox from "./SupCard";

export function FocusSupButton() {
  const [isFocused, setIsFocused] = useState(false);
  // "Focus" shows your most recent sup full-screen: a reminder of what you
  // said you're doing right now. Ordered by timestamp explicitly; this used to
  // rely on primary-key order, which only coincidentally tracks creation time.
  const entry = useLiveQuery(() => db.sups.orderBy("timestamp").last());
  if (!entry) {
    return <></>;
  }

  return (
    <>
      <Modal
        opened={isFocused}
        onClose={() => setIsFocused(false)}
        title="Focus Mode"
        fullScreen
      >
        <SupBox entry={entry} />
      </Modal>

      <Button onClick={() => setIsFocused(!isFocused)}>Focus</Button>
    </>
  );
}
