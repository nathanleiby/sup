import {
  Box,
  CloseButton,
  ColorSwatch,
  Group,
  MultiSelectValueProps,
  Text,
  rem,
  useMantineTheme,
} from "@mantine/core";

import { forwardRef } from "react";
import { tagToColorParts } from "./tagColor";

interface ItemProps extends React.ComponentPropsWithoutRef<"div"> {
  label: string;
  description?: string;
}

/** Dropdown row for a tag in a MultiSelect: color swatch + name. */

export const TagSelectItem = forwardRef<HTMLDivElement, ItemProps>(
  ({ label, description, ...others }: ItemProps, ref) => {
    const theme = useMantineTheme();
    const [color, shade] = tagToColorParts(label);
    return (
      <div ref={ref} {...others}>
        <Group noWrap>
          <ColorSwatch
            size={16}
            color={theme.colors[color][shade]}
          />
          <Text>{label}</Text>
          <Text size="xs" color="dimmed">
            {description}
          </Text>
        </Group>
      </div>
    );
  }
);

/** Selected-tag "pill" inside a MultiSelect: color swatch + name + remove. */
export function TagValue({
  value,
  label,
  onRemove,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- pulled out so it isn't spread onto the <div>
  classNames,
  ...others
}: MultiSelectValueProps & { value: string }) {
  const theme = useMantineTheme();
  const [color, shade] = tagToColorParts(value);
  return (
    <div {...others}>
      <Box
        sx={(theme) => ({
          display: "flex",
          cursor: "default",
          alignItems: "center",
          backgroundColor:
            theme.colorScheme === "dark" ? theme.colors.dark[7] : theme.white,
          border: `${rem(1)} solid ${
            theme.colorScheme === "dark"
              ? theme.colors.dark[7]
              : theme.colors.gray[4]
          }`,
          paddingLeft: theme.spacing.xs,
          borderRadius: theme.radius.sm,
        })}
      >
        <Box mr={10}>
          <ColorSwatch
            size={16}
            color={theme.colors[color][shade]}
          />
        </Box>
        <Box sx={{ lineHeight: 1, fontSize: rem(12) }}>{label}</Box>
        <CloseButton
          onMouseDown={onRemove}
          variant="transparent"
          size={22}
          iconSize={14}
          tabIndex={-1}
        />
      </Box>
    </div>
  );
}
