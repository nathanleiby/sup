import {
  Box,
  Button,
  Checkbox,
  Group,
  Indicator,
  MultiSelect,
  Text,
  Textarea,
  TextInput,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { hasLength, useForm } from "@mantine/form";
import { useFocusTrap } from "@mantine/hooks";
import { useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";
import { isSameDay } from "date-fns";
import { db } from "../db";
import { useLiveQuery } from "../dexie-react-hooks";
import { CheckboxStarIcon } from "./CheckboxStarIcon";
import { todoLoaderData } from "./todoLoader";
import {
  cleanTags,
  normalizeTag,
  shouldCreateTag,
  uniqueTags,
} from "./todoFilters";
import { TagSelectItem, TagValue } from "./Value";

export default function CreateOrEditTodo() {
  const { todo } = useLoaderData() as todoLoaderData;
  const initialValues = todo
    ? todo
    : {
        summary: "",
        notes: "",
        tags: [],
        isComplete: false,
        isStarred: false,
        dueDate: undefined,
      };

  const form = useForm({
    initialValues,
    validate: {
      summary: hasLength(
        { min: 3 },
        "Summary must be at least 3 characters long"
      ),
    },
  });

  // TODO: update this query to grab unique tags directly
  const results = useLiveQuery(() =>
    db.todos.orderBy("created_at").reverse().limit(100).toArray()
  );

  const [createdSelectOptions, setCreatedSelectOptions] = useState<string[]>(
    []
  );

  const allExistingTags = uniqueTags(results || []);

  const selectOptions = allExistingTags.concat(createdSelectOptions);

  const navigate = useNavigate();
  const focusRef = useFocusTrap();
  const today = new Date();

  return (
    <>
      <Text size={36}>{todo ? "Edit" : "Add"} Todo</Text>
      <Box
        ref={focusRef}
        component="form"
        maw={400}
        mx="auto"
        onSubmit={form.onSubmit((values) => {
          const { summary, notes, isComplete, isStarred, dueDate } = values;
          const tags = cleanTags(values.tags);
          const asyncWrapper = async () => {
            if (todo) {
              const changes = {
                summary,
                notes,
                tags,
                isComplete,
                isStarred,
                dueDate,
              };
              await db.updateTodo(todo.id!, changes);
              navigate(`/todos/${todo.id}`);
            } else {
              const id = await db.todos.add({
                summary,
                notes,
                created_at: new Date(),
                tags,
                isComplete: false,
                isStarred,
                dueDate,
              });
              navigate(`/todos/${id}`);
            }
          };
          asyncWrapper().catch(console.error);
        })}
      >
        <TextInput
          label="Summary"
          placeholder="Summary"
          withAsterisk
          {...form.getInputProps("summary")}
        />
        <Textarea
          label="Notes"
          placeholder="Notes"
          mt="md"
          {...form.getInputProps("notes")}
        />
        <MultiSelect
          data={selectOptions}
          label="Tags"
          placeholder="Tags"
          mt="md"
          valueComponent={TagValue}
          itemComponent={TagSelectItem}
          searchable
          clearable
          creatable
          getCreateLabel={(query) => `add new tag: ${normalizeTag(query)}`}
          shouldCreate={(query, data) =>
            shouldCreateTag(
              query,
              data.map((d) => d.value)
            )
          }
          onCreate={(query) => {
            const tag = normalizeTag(query);
            setCreatedSelectOptions(createdSelectOptions.concat([tag]));
            return tag;
          }}
          {...form.getInputProps("tags")}
        />
        <DatePickerInput
          label="Due Date"
          mt="md"
          renderDay={(date) => {
            const day = date.getDate();
            return (
              <Indicator
                size={6}
                offset={-5}
                // Dot marks today. (Used to compare only day-of-month, so
                // e.g. the 1st of every visible month got a dot.)
                disabled={!isSameDay(date, today)}
              >
                <div>{day}</div>
              </Indicator>
            );
          }}
          clearable
          {...form.getInputProps("dueDate")}
        />
        <Group>
          <Checkbox
            label="Is Starred"
            mt="md"
            icon={CheckboxStarIcon}
            {...form.getInputProps("isStarred")}
          />
        </Group>
        {todo && (
          <Checkbox
            label="Is Complete"
            mt="md"
            {...form.getInputProps("isComplete")}
          />
        )}
        <Group position="right" mt="md">
          <Button type="submit">Submit</Button>
        </Group>
      </Box>
    </>
  );
}
