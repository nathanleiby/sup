/**
 * Data layer: a single Dexie (IndexedDB) database, synced to Dexie Cloud.
 *
 * - All reads/writes go to local IndexedDB first (offline-first); the
 *   dexie-cloud-addon replicates changes to/from the hosted Dexie Cloud DB.
 * - `requireAuth: true` means Dexie Cloud shows its own email + one-time-code
 *   login dialog before the DB opens. There is no app-owned auth.
 * - Components read via `useLiveQuery` (see ./dexie-react-hooks), which
 *   re-renders whenever the underlying tables change, locally or via sync.
 *
 * See docs/03-architecture.md for diagrams.
 */
import Dexie, { Table } from "dexie";
import dexieCloud from "dexie-cloud-addon";

/**
 * A "Sup" (as in "what's up?"): a short, timestamped status note about what
 * you are doing right now, optionally linked to the Todo it relates to.
 * Sups are append-mostly; together they form a work log / timeline.
 *
 * (Named `Entry` for historical reasons; the table is `sups`.)
 */
export interface Entry {
  /** Dexie Cloud global id (auto-generated, see "@id" in the schema). */
  id?: string;
  /** When the sup was created. Set once; never edited. */
  timestamp: Date;
  summary: string;
  notes: string;
  /** Related todo. `undefined` when never set, `null` when cleared in the form. */
  todo_id?: string | null;
}

export interface TodoItem {
  /** Dexie Cloud global id (auto-generated, see "@id" in the schema). */
  id?: string;
  created_at: Date;
  summary: string;
  notes: string;
  /** Free-form tag names. Colors are derived from the name (Todos/tagColor.ts). */
  tags: string[];
  isComplete: boolean;
  isStarred: boolean;
  dueDate?: Date | null;
}

/**
 * Which Dexie Cloud database to sync with. Defaults to the production DB (the
 * one https://nathanleiby.github.io/sup uses). Set VITE_DEXIE_CLOUD_URL in
 * `.env.local` to point local dev at a separate dev DB, so experiments and
 * schema changes don't touch real data. See docs/03-architecture.md.
 */
const DEXIE_CLOUD_URL: string =
  import.meta.env.VITE_DEXIE_CLOUD_URL || "https://z08fbafgx.dexie.cloud";

export class MySubClassedDexie extends Dexie {
  sups!: Table<Entry, string>;
  todos!: Table<TodoItem, string>;

  constructor() {
    super("supDatabase", { addons: [dexieCloud] });

    // Schema: "@id" = Dexie Cloud auto-generated global primary key; the rest
    // are secondary indexes. NOTE: only fields you query/sort by need an index.
    // `summary`/`notes` are indexed but never queried, and `tags` is a plain
    // (not multiEntry `*tags`) index, so "todos with tag X" can't use it.
    // Changing this requires bumping the version (see docs/03-architecture.md).
    this.version(7).stores({
      sups: "@id, timestamp, summary, notes, todo_id",
      todos:
        "@id, created_at, summary, notes, tags, isComplete, isStarred, dueDate",
    });

    this.cloud.configure({
      databaseUrl: DEXIE_CLOUD_URL,
      requireAuth: true,
    });
  }

  /**
   * Partially update a todo.
   *
   * Prefer this over `db.todos.update` directly: dexie@4.0.1-alpha's
   * `UpdateSpec<T>` type rejects ordinary objects when T has array/Date fields,
   * so the cast lives here in one place instead of @ts-ignore at each call
   * site. Remove the cast after upgrading Dexie.
   */
  updateTodo(id: string, changes: Partial<Omit<TodoItem, "id">>) {
    return this.todos.update(id, changes as never);
  }
}

export const db = new MySubClassedDexie();
