import {
  Burger,
  Button,
  Container,
  createStyles,
  Group,
  Header,
  MediaQuery,
  Tabs,
  Text,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconRipple } from "@tabler/icons-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { db } from "./db";
import { useObservable } from "./dexie-react-hooks";
import { FocusSupButton } from "./Sups/FocusSupButton";

const useStyles = createStyles((theme) => ({
  titleLink: {
    textDecoration: "none",
    color: theme.colors.pink[4],
    "&:focus, &:hover, &:visited, &:link, &:active": {
      textDecoration: "none",
    },
  },
}));

const TABS = ["sups", "todos", "timeline", "settings"] as const;

/**
 * Derive the active top-level tab from the URL, e.g. "/todos/abc/edit" -> "todos".
 * (Previously this read a `:tabValue` route param that no route defines, so no
 * tab was ever highlighted.)
 */
function activeTab(pathname: string): string | null {
  const first = pathname.split("/").filter(Boolean)[0];
  return (TABS as readonly string[]).includes(first) ? first : null;
}

export function HeaderWithTabs() {
  const { theme, classes } = useStyles();
  // NOTE: the burger toggles state but there is no Navbar to open yet, so on
  // mobile it is a no-op. See docs/02-design.md ("Mobile").
  const [opened, { toggle }] = useDisclosure(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Subscribe to Dexie Cloud observables so the header re-renders when the
  // user logs in or the sync phase changes. (Reading `.value` directly, as this
  // component used to, only showed whatever the phase was at first render.)
  const user = useObservable(() => db.cloud.currentUser, []);
  const syncState = useObservable(() => db.cloud.syncState, []);
  const phase = syncState?.phase ?? "initial";

  return (
    <Header height={{ base: 50, md: 70 }} p="md">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: "100%",
        }}
      >
        <MediaQuery largerThan="sm" styles={{ display: "none" }}>
          <Burger
            opened={opened}
            onClick={() => toggle()}
            size="sm"
            color={theme.colors.gray[6]}
            mr="xl"
          />
        </MediaQuery>

        <Link to="/" className={classes.titleLink}>
          <Title>
            <IconRipple /> Sup
          </Title>
        </Link>
        {/* TODO: someday, use icons */}
        <Text ml="lg">{phase}</Text>
        <Container>
          <Group position="apart">
            <Tabs
              value={activeTab(location.pathname)}
              onTabChange={(value) => navigate(`/${value}`)}
            >
              <Tabs.List>
                <Tabs.Tab value="sups">Sups</Tabs.Tab>
                <Tabs.Tab value="todos">Todos</Tabs.Tab>
                <Tabs.Tab value="timeline">Timeline</Tabs.Tab>
                <Tabs.Tab value="settings">Settings</Tabs.Tab>
              </Tabs.List>
            </Tabs>
            <FocusSupButton />
            <Button
              // "Force sync". Only enabled when idle, to avoid stacking syncs.
              disabled={phase !== "in-sync"}
              onClick={() => db.cloud.sync()}
            >
              Sync
            </Button>
          </Group>
        </Container>
        <Text>{user?.isLoggedIn ? `User = ${user.name}` : undefined}</Text>
      </div>
    </Header>
  );
}
