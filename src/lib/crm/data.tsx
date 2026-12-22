import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TABLES, today, type CrmData, type TableName } from "./model";

type Result = { data: unknown; error: { message: string } | null };
/** The few query-builder calls the CRM uses. Keeping them listed makes the data rules easy to check. */
type Query = PromiseLike<Result> & {
  select(columns?: string): Query;
  insert(values: object | object[]): Query;
  update(values: object): Query;
  delete(): Query;
  eq(column: string, value: unknown): Query;
  order(column: string, options?: { ascending?: boolean }): Query;
  single(): Query;
};
const db = () => supabase as unknown as { from(table: string): Query };

export type Row = Record<string, unknown> & { id: string };
export type Values = Record<string, unknown>;

async function run(query: Query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

const ORDER: Partial<Record<TableName, string>> = { crm_project_deliverables: "created_at" };
async function fetchTable(table: TableName) {
  const column = ORDER[table] ?? "created_at";
  return (await run(db().from(table).select("*").order(column, { ascending: false }))) as Row[];
}

const EMPTY: CrmData = {
  leads: [],
  companies: [],
  contacts: [],
  deals: [],
  tasks: [],
  activities: [],
  messages: [],
  projects: [],
  deliverables: [],
  quotes: [],
  invoices: [],
  payments: [],
};
const ALL = Object.keys(TABLES) as TableName[];
/** Tables whose rows a change can also alter, through triggers or cascades. */
const KNOCK_ON: Partial<Record<TableName, TableName[]>> = { crm_payments: ["crm_invoices"] };

export type Opened = { table: TableName; id: string } | { table: TableName; create: Values };

type CrmContext = {
  data: CrmData;
  userId: string | null;
  loading: boolean;
  error: string;
  notice: string;
  setError(message: string): void;
  flash(message: string): void;
  reload(tables?: TableName[]): Promise<void>;
  create(table: TableName, values: Values): Promise<Row>;
  update(table: TableName, id: string, values: Values): Promise<Row>;
  remove(table: TableName, id: string): Promise<void>;
  log(values: Values): Promise<void>;
  opened: Opened | null;
  open(table: TableName, id: string): void;
  openCreate(table: TableName, values?: Values): void;
  close(): void;
};

const Context = createContext<CrmContext | null>(null);

export function CrmProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [data, setData] = useState<CrmData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [opened, setOpened] = useState<Opened | null>(null);

  const reload = useCallback(async (tables: TableName[] = ALL) => {
    const rows = await Promise.all(tables.map(fetchTable));
    setData((current) => {
      const next = { ...current };
      tables.forEach((table, index) => {
        (next as Record<string, unknown>)[TABLES[table]] = rows[index];
      });
      return next;
    });
  }, []);

  useEffect(() => {
    reload()
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Unable to load the CRM."))
      .finally(() => setLoading(false));
  }, [reload]);

  const flash = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice((current) => (current === message ? "" : current)), 3500);
  }, []);

  const value = useMemo<CrmContext>(() => {
    const refresh = (table: TableName) => reload([table, ...(KNOCK_ON[table] ?? [])]);
    return {
      data,
      userId,
      loading,
      error,
      notice,
      setError,
      flash,
      reload,
      async create(table, values) {
        const row = (await run(db().from(table).insert(values).select().single())) as Row;
        await refresh(table);
        return row;
      },
      async update(table, id, values) {
        const row = (await run(
          db().from(table).update(values).eq("id", id).select().single(),
        )) as Row;
        await refresh(table);
        return row;
      },
      async remove(table, id) {
        await run(db().from(table).delete().eq("id", id));
        // Deleting a client or project cascades to many tables, so reload everything.
        await reload();
      },
      async log(values) {
        await run(
          db()
            .from("crm_activities")
            .insert({ type: "Note", created_by: userId, ...values }),
        );
        await reload(["crm_activities"]);
      },
      opened,
      open: (table, id) => setOpened({ table, id }),
      openCreate: (table, values = {}) => setOpened({ table, create: values }),
      close: () => setOpened(null),
    };
  }, [data, userId, loading, error, notice, flash, reload, opened]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCrm() {
  const context = useContext(Context);
  if (!context) throw new Error("useCrm must be used inside CrmProvider");
  return context;
}

/** Name lookups used across every list. */
export function useNames() {
  const { data } = useCrm();
  return useMemo(() => {
    const byId = <T extends { id: string }>(rows: T[], label: (row: T) => string) =>
      Object.fromEntries(rows.map((row) => [row.id, label(row)])) as Record<string, string>;
    return {
      company: byId(data.companies, (row) => row.name),
      contact: byId(data.contacts, (row) => row.name),
      lead: byId(data.leads, (row) => (row.company ? `${row.name} · ${row.company}` : row.name)),
      deal: byId(data.deals, (row) => row.name),
      project: byId(data.projects, (row) => row.name),
      invoice: byId(data.invoices, (row) => row.number),
      quote: byId(data.quotes, (row) => `${row.number} · ${row.title}`),
    };
  }, [data]);
}

export { today };
