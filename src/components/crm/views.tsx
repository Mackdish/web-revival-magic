import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, MessageCircle, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCrm, useNames } from "@/lib/crm/data";
import {
  OPEN_STAGES,
  SOURCES,
  STAGE_NAMES,
  activePlanPrice,
  addMonths,
  countsAsRevenue,
  daysBetween,
  downloadCsv,
  followUpState,
  formatDate,
  formatDateTime,
  healthLabel,
  healthScore,
  invoiceBalance,
  invoiceState,
  isClosed,
  isCustomer,
  leadScore,
  money,
  monthLabel,
  monthOf,
  num,
  percent,
  projectLate,
  projectMargin,
  scoreGrade,
  stageWeight,
  today,
  type Lead,
} from "@/lib/crm/model";
import { whatsappLink } from "./panels";
import {
  Badge,
  Btn,
  Choice,
  Empty,
  ExportBtn,
  Filters,
  PageHead,
  Panel,
  Pill,
  SearchBox,
  Stat,
  Table,
  Tabs,
  matches,
  type Column,
} from "./ui";

export type ViewId =
  | "today"
  | "inquiries"
  | "leads"
  | "pipeline"
  | "clients"
  | "contacts"
  | "deals"
  | "projects"
  | "tasks"
  | "quotes"
  | "invoices"
  | "payments"
  | "messages"
  | "activity"
  | "reports"
  | "search";

const FOLLOW_ORDER = { Overdue: 0, Today: 1, "No date": 2, Upcoming: 3 } as const;
function dueLeads(leads: Lead[]) {
  return leads
    .map((lead) => ({ lead, state: followUpState(lead) }))
    .filter((item) => item.state && item.state !== "Upcoming")
    .sort(
      (a, b) =>
        FOLLOW_ORDER[a.state!] - FOLLOW_ORDER[b.state!] ||
        String(a.lead.next_follow_up).localeCompare(String(b.lead.next_follow_up)),
    );
}

function NewBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Btn variant="primary" onClick={onClick}>
      <Plus /> {label}
    </Btn>
  );
}

function ListRow({
  title,
  meta,
  side,
  onClick,
}: {
  title: ReactNode;
  meta?: ReactNode;
  side?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-start justify-between gap-3 px-5 py-3 text-left hover:bg-white/[0.03]"
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium">{title}</span>
        {meta && <span className="mt-0.5 block text-xs text-slate-500">{meta}</span>}
      </span>
      {side && <span className="shrink-0 text-right text-sm">{side}</span>}
    </button>
  );
}

export function TodayView({ go }: { go: (view: ViewId) => void }) {
  const crm = useCrm();
  const { data, open } = crm;
  const names = useNames();
  const now = today();
  const month = now.slice(0, 7);
  const follow = dueLeads(data.leads);
  const overdueLeads = follow.filter((item) => item.state === "Overdue").length;
  const tasks = data.tasks
    .filter((t) => !t.completed && t.due_date && t.due_date.slice(0, 10) <= now)
    .sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)));
  const overdue = data.invoices
    .filter((i) => invoiceState(i) === "Overdue")
    .sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)));
  const overdueTotal = overdue.reduce((s, i) => s + invoiceBalance(i), 0);
  const collected = data.payments
    .filter((p) => monthOf(p.date) === month)
    .reduce((s, p) => s + num(p.amount), 0);
  const invoiced = data.invoices
    .filter((i) => countsAsRevenue(i) && monthOf(i.issued_on ?? i.created_at) === month)
    .reduce((s, i) => s + num(i.amount), 0);
  const recurring = data.companies.reduce((s, c) => s + activePlanPrice(c), 0);
  const plans = data.companies.filter((c) => activePlanPrice(c) > 0).length;
  const pipeline = data.leads
    .filter((l) => !isClosed(l.status))
    .reduce((s, l) => s + num(l.value) * stageWeight(l.status), 0);
  const renewals = data.companies
    .filter(
      (c) => c.plan_status === "Active" && c.renewal_date && daysBetween(now, c.renewal_date) <= 45,
    )
    .sort((a, b) => String(a.renewal_date).localeCompare(String(b.renewal_date)));
  const atRisk = data.companies.filter((c) => {
    const label = healthLabel(healthScore(c));
    return isCustomer(c) && (label === "Red" || label === "Amber");
  });
  const late = data.projects.filter((p) => projectLate(p) && p.status !== "Completed");

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={new Date().toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
        title="Today"
        description="Follow-ups first, then tasks, then money. Everything here needs action now."
        actions={<NewBtn label="New lead" onClick={() => crm.openCreate("crm_leads")} />}
      />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        <Stat
          label="Follow-ups due"
          value={follow.length}
          detail={`${overdueLeads} overdue`}
          tone={overdueLeads ? "bad" : undefined}
          onClick={() => go("leads")}
        />
        <Stat
          label="Tasks due"
          value={tasks.length}
          detail="today or earlier"
          tone={tasks.length ? "warn" : undefined}
          onClick={() => go("tasks")}
        />
        <Stat
          label="Overdue money"
          value={money(overdueTotal)}
          detail={`${overdue.length} invoices`}
          tone={overdueTotal ? "bad" : undefined}
          onClick={() => go("invoices")}
        />
        <Stat
          label={`Collected in ${monthLabel(month)}`}
          value={money(collected)}
          detail={`${money(invoiced)} invoiced`}
          onClick={() => go("payments")}
        />
        <Stat
          label="Recurring revenue"
          value={`${money(recurring)}/mo`}
          detail={`${plans} active plans`}
          onClick={() => go("clients")}
        />
        <Stat
          label="Weighted pipeline"
          value={money(pipeline)}
          detail="open leads × stage likelihood"
          onClick={() => go("pipeline")}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          title="Follow up"
          detail="Overdue first. A lead without a date is a lead being lost."
          action={
            <Btn size="sm" variant="ghost" onClick={() => go("leads")}>
              All leads <ArrowRight />
            </Btn>
          }
        >
          {follow.length ? (
            <div className="divide-y divide-slate-800">
              {follow.slice(0, 12).map(({ lead, state }) => {
                const wa = whatsappLink(lead.phone);
                return (
                  <div key={lead.id} className="flex items-center gap-2 pr-4">
                    <div className="min-w-0 flex-1">
                      <ListRow
                        onClick={() => open("crm_leads", lead.id)}
                        title={lead.company ? `${lead.name} · ${lead.company}` : lead.name}
                        meta={
                          lead.next_action ||
                          `${lead.status}${lead.next_follow_up ? ` · due ${formatDate(lead.next_follow_up)}` : ""}`
                        }
                        side={<Pill value={state} />}
                      />
                    </div>
                    {wa && (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`WhatsApp ${lead.name}`}
                        className="text-primary"
                      >
                        <MessageCircle className="size-4" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="p-5 text-sm text-slate-500">
              No follow-ups due. Spend the time on new prospects.
            </p>
          )}
        </Panel>

        <Panel
          title="Tasks due"
          action={
            <Btn size="sm" variant="ghost" onClick={() => go("tasks")}>
              All tasks <ArrowRight />
            </Btn>
          }
        >
          {tasks.length ? (
            <div className="divide-y divide-slate-800">
              {tasks.slice(0, 10).map((task) => (
                <ListRow
                  key={task.id}
                  onClick={() => open("crm_tasks", task.id)}
                  title={task.title}
                  meta={[
                    task.lead_id && names.lead[task.lead_id],
                    task.company_id && names.company[task.company_id],
                    task.project_id && names.project[task.project_id],
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  side={
                    <Pill
                      value={
                        task.due_date && task.due_date.slice(0, 10) < now ? "Overdue" : "Today"
                      }
                    />
                  }
                />
              ))}
            </div>
          ) : (
            <p className="p-5 text-sm text-slate-500">Nothing due.</p>
          )}
        </Panel>

        <Panel
          title="Money to collect"
          action={
            <Btn size="sm" variant="ghost" onClick={() => go("invoices")}>
              Invoices <ArrowRight />
            </Btn>
          }
        >
          {overdue.length ? (
            <div className="divide-y divide-slate-800">
              {overdue.slice(0, 8).map((invoice) => (
                <ListRow
                  key={invoice.id}
                  onClick={() => open("crm_invoices", invoice.id)}
                  title={`${invoice.number} · ${names.company[invoice.company_id ?? ""] ?? "No client"}`}
                  meta={`Due ${formatDate(invoice.due_date)} · ${daysBetween(invoice.due_date!, now)} days late`}
                  side={
                    <span className="font-semibold tabular-nums text-red-300">
                      {money(invoiceBalance(invoice))}
                    </span>
                  }
                />
              ))}
            </div>
          ) : (
            <p className="p-5 text-sm text-slate-500">No overdue invoices.</p>
          )}
        </Panel>

        <Panel
          title="Clients to look after"
          detail="Renewals in the next 45 days, clients scored amber or red, and late projects."
        >
          {renewals.length + atRisk.length + late.length ? (
            <div className="divide-y divide-slate-800">
              {renewals.map((c) => (
                <ListRow
                  key={`r${c.id}`}
                  onClick={() => open("crm_companies", c.id)}
                  title={c.name}
                  meta={`${c.plan} renews ${formatDate(c.renewal_date)}`}
                  side={<Badge tone="warn">Renewal</Badge>}
                />
              ))}
              {atRisk.map((c) => (
                <ListRow
                  key={`h${c.id}`}
                  onClick={() => open("crm_companies", c.id)}
                  title={c.name}
                  meta="Call this week before any sales talk"
                  side={<Pill value={healthLabel(healthScore(c))} />}
                />
              ))}
              {late.map((p) => (
                <ListRow
                  key={`p${p.id}`}
                  onClick={() => open("crm_projects", p.id)}
                  title={p.name}
                  meta={`Due ${formatDate(p.due_date)} · ${names.company[p.company_id ?? ""] ?? ""}`}
                  side={<Pill value="Late" />}
                />
              ))}
            </div>
          ) : (
            <p className="p-5 text-sm text-slate-500">Nothing needs attention.</p>
          )}
        </Panel>
      </div>

      <Panel
        title="Recent activity"
        action={
          <Btn size="sm" variant="ghost" onClick={() => go("activity")}>
            All activity <ArrowRight />
          </Btn>
        }
      >
        {data.activities.length ? (
          <div className="divide-y divide-slate-800">
            {data.activities.slice(0, 8).map((a) => (
              <ListRow
                key={a.id}
                onClick={() =>
                  a.lead_id
                    ? open("crm_leads", a.lead_id)
                    : a.company_id
                      ? open("crm_companies", a.company_id)
                      : open("crm_activities", a.id)
                }
                title={`${a.type} · ${a.title}`}
                meta={[
                  a.lead_id && names.lead[a.lead_id],
                  a.company_id && names.company[a.company_id],
                  formatDateTime(a.created_at),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            ))}
          </div>
        ) : (
          <p className="p-5 text-sm text-slate-500">No activity logged yet.</p>
        )}
      </Panel>
    </div>
  );
}

type LeadTab = "due" | "open" | "won" | "lost" | "all";
export function LeadsView() {
  const crm = useCrm();
  const [tab, setTab] = useState<LeadTab>("due");
  const [term, setTerm] = useState("");
  const [source, setSource] = useState("");
  const leads = crm.data.leads;
  const due = new Set(dueLeads(leads).map((item) => item.lead.id));
  const filters: Record<LeadTab, (lead: Lead) => boolean> = {
    due: (l) => due.has(l.id),
    open: (l) => !isClosed(l.status),
    won: (l) => l.status === "Won",
    lost: (l) => l.status === "Lost",
    all: () => true,
  };
  const rows = leads
    .filter(filters[tab])
    .filter((l) => !source || l.source === source)
    .filter((l) =>
      matches(term, l.name, l.company, l.phone, l.email, l.area, l.next_action, l.notes),
    )
    .sort((a, b) =>
      tab === "due"
        ? FOLLOW_ORDER[followUpState(a)!] - FOLLOW_ORDER[followUpState(b)!] ||
          String(a.next_follow_up).localeCompare(String(b.next_follow_up))
        : String(b.created_at).localeCompare(String(a.created_at)),
    );
  const columns: Column<Lead>[] = [
    {
      label: "Lead",
      render: (l) => (
        <>
          <p className="font-medium">{l.name}</p>
          <p className="text-xs text-slate-500">
            {[l.company, l.area].filter(Boolean).join(" · ")}
          </p>
        </>
      ),
    },
    { label: "Stage", render: (l) => <Pill value={l.status} /> },
    {
      label: "Score",
      render: (l) => {
        const s = leadScore(l);
        return s === null ? (
          <span className="text-slate-600">–</span>
        ) : (
          <span>
            {s} <span className="text-xs text-slate-500">{scoreGrade(s)}</span>
          </span>
        );
      },
    },
    {
      label: "Next follow-up",
      render: (l) => {
        const state = followUpState(l);
        return (
          <div>
            <p>{formatDate(l.next_follow_up)}</p>
            {state && state !== "Upcoming" && <Pill value={state} />}
            <p className="mt-1 max-w-56 truncate text-xs text-slate-500">{l.next_action}</p>
          </div>
        );
      },
    },
    { label: "Value", align: "right", render: (l) => money(l.value) },
    { label: "Source", render: (l) => <span className="text-slate-400">{l.source}</span> },
  ];
  const exportRows = () =>
    downloadCsv(
      "leads",
      [
        "Name",
        "Business",
        "Phone",
        "Email",
        "Area",
        "Segment",
        "Source",
        "Stage",
        "Score",
        "Next action",
        "Next follow-up",
        "Value",
        "Touches",
        "Added",
      ],
      rows.map((l) => [
        l.name,
        l.company,
        l.phone,
        l.email,
        l.area,
        l.segment,
        l.source,
        l.status,
        leadScore(l),
        l.next_action,
        l.next_follow_up,
        num(l.value),
        num(l.touches),
        formatDate(l.created_at),
      ]),
    );
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Sales"
        title="Leads"
        description="Every open lead needs a next action and a date."
        actions={
          <>
            <ExportBtn onClick={exportRows} />
            <NewBtn label="New lead" onClick={() => crm.openCreate("crm_leads")} />
          </>
        }
      />
      <Filters>
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            { id: "due", label: "Follow up now", count: due.size },
            { id: "open", label: "Open", count: leads.filter(filters.open).length },
            { id: "won", label: "Won", count: leads.filter(filters.won).length },
            { id: "lost", label: "Lost", count: leads.filter(filters.lost).length },
            { id: "all", label: "All", count: leads.length },
          ]}
        />
        <Choice
          label="Source"
          className="w-auto"
          value={source}
          options={SOURCES}
          blank="All sources"
          onChange={setSource}
        />
        <SearchBox value={term} onChange={setTerm} placeholder="Search leads…" />
      </Filters>
      <Table
        columns={columns}
        rows={rows}
        onRow={(l) => crm.open("crm_leads", l.id)}
        empty={
          tab === "due"
            ? "No follow-ups due. Every open lead has a future date."
            : "No leads here yet."
        }
      />
    </div>
  );
}

export function PipelineView() {
  const crm = useCrm();
  const open = crm.data.leads.filter((l) => !isClosed(l.status));
  const month = today().slice(0, 7);
  const wonMonth = crm.data.leads.filter(
    (l) => l.status === "Won" && monthOf(l.closed_at) === month,
  );
  const total = open.reduce((s, l) => s + num(l.value), 0);
  const weighted = open.reduce((s, l) => s + num(l.value) * stageWeight(l.status), 0);
  const move = async (lead: Lead, status: string) => {
    await crm.update("crm_leads", lead.id, {
      status,
      closed_at: isClosed(status) ? new Date().toISOString() : null,
    });
    await crm.log({ type: "Note", title: `Stage moved to ${status}`, lead_id: lead.id });
  };
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Sales"
        title="Pipeline"
        description="Open leads by stage. Weighted value uses each stage's likelihood of closing."
        actions={<NewBtn label="New lead" onClick={() => crm.openCreate("crm_leads")} />}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Open value" value={money(total)} detail={`${open.length} leads`} />
        <Stat label="Weighted value" value={money(weighted)} />
        <Stat
          label={`Won in ${monthLabel(month)}`}
          value={wonMonth.length}
          detail={money(wonMonth.reduce((s, l) => s + num(l.value), 0))}
          tone="good"
        />
      </div>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {OPEN_STAGES.map((stage, index) => {
          const items = open.filter((l) => (l.status ?? "New") === stage);
          return (
            <div key={stage} className="w-64 shrink-0 border border-slate-800 bg-slate-900">
              <div className="border-b border-slate-800 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{stage}</p>
                  <span className="text-xs text-slate-500">{items.length}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {money(items.reduce((s, l) => s + num(l.value), 0))}
                </p>
              </div>
              <div className="space-y-2 p-2">
                {items.map((lead) => {
                  const state = followUpState(lead);
                  return (
                    <div key={lead.id} className="border border-slate-800 bg-slate-950 p-3">
                      <button
                        onClick={() => crm.open("crm_leads", lead.id)}
                        className="block w-full text-left"
                      >
                        <p className="text-sm font-medium">{lead.company || lead.name}</p>
                        <p className="text-xs text-slate-500">
                          {lead.company ? lead.name : lead.area}
                        </p>
                        <p className="mt-2 text-sm tabular-nums">{money(lead.value)}</p>
                      </button>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        {state && state !== "Upcoming" ? (
                          <Pill value={state} />
                        ) : (
                          <span className="text-xs text-slate-500">
                            {formatDate(lead.next_follow_up)}
                          </span>
                        )}
                        {index < OPEN_STAGES.length - 1 && (
                          <Btn
                            size="sm"
                            variant="ghost"
                            onClick={() => move(lead, OPEN_STAGES[index + 1]!)}
                            aria-label={`Move ${lead.name} to ${OPEN_STAGES[index + 1]}`}
                          >
                            {OPEN_STAGES[index + 1]} <ArrowRight />
                          </Btn>
                        )}
                      </div>
                    </div>
                  );
                })}
                {!items.length && <p className="p-3 text-xs text-slate-600">None</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type ClientTab = "customers" | "prospects" | "inactive" | "all";
export function ClientsView() {
  const crm = useCrm();
  const { data } = crm;
  const [tab, setTab] = useState<ClientTab>("customers");
  const [term, setTerm] = useState("");
  const owed = useMemo(() => {
    const map: Record<string, number> = {};
    for (const invoice of data.invoices)
      if (invoice.company_id && invoice.status !== "Draft" && invoice.status !== "Cancelled")
        map[invoice.company_id] = (map[invoice.company_id] ?? 0) + invoiceBalance(invoice);
    return map;
  }, [data.invoices]);
  const tabs: Record<ClientTab, (status: string | null) => boolean> = {
    customers: (s) => s === "Customer" || s === "Active",
    prospects: (s) => !s || s === "Prospect",
    inactive: (s) => s === "Inactive",
    all: () => true,
  };
  const rows = data.companies
    .filter((c) => tabs[tab](c.status))
    .filter((c) => matches(term, c.name, c.industry, c.location, c.phone, c.email, c.plan))
    .sort((a, b) => a.name.localeCompare(b.name));
  const recurring = data.companies.reduce((s, c) => s + activePlanPrice(c), 0);
  const owedTotal = Object.values(owed).reduce((s, v) => s + v, 0);
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Clients"
        title="Clients"
        description="Businesses you work with or are close to winning, with their plans, health and balances."
        actions={
          <>
            <ExportBtn
              onClick={() =>
                downloadCsv(
                  "clients",
                  [
                    "Client",
                    "Status",
                    "Industry",
                    "Phone",
                    "Email",
                    "Plan",
                    "Plan price",
                    "Plan status",
                    "Renewal",
                    "Health",
                    "Owed",
                  ],
                  rows.map((c) => [
                    c.name,
                    c.status,
                    c.industry,
                    c.phone,
                    c.email,
                    c.plan,
                    num(c.plan_price),
                    c.plan_status,
                    c.renewal_date,
                    healthScore(c),
                    owed[c.id] ?? 0,
                  ]),
                )
              }
            />
            <NewBtn label="New client" onClick={() => crm.openCreate("crm_companies")} />
          </>
        }
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          label="Recurring revenue"
          value={`${money(recurring)}/mo`}
          detail={`${data.companies.filter((c) => activePlanPrice(c) > 0).length} active plans`}
        />
        <Stat label="Customers" value={data.companies.filter((c) => isCustomer(c)).length} />
        <Stat
          label="Owed by clients"
          value={money(owedTotal)}
          tone={owedTotal ? "warn" : undefined}
        />
      </div>
      <Filters>
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            {
              id: "customers",
              label: "Customers",
              count: data.companies.filter((c) => tabs.customers(c.status)).length,
            },
            {
              id: "prospects",
              label: "Prospects",
              count: data.companies.filter((c) => tabs.prospects(c.status)).length,
            },
            { id: "inactive", label: "Inactive" },
            { id: "all", label: "All", count: data.companies.length },
          ]}
        />
        <SearchBox value={term} onChange={setTerm} placeholder="Search clients…" />
      </Filters>
      <Table
        rows={rows}
        onRow={(c) => crm.open("crm_companies", c.id)}
        empty="No clients here yet. Convert a won lead, or add one."
        columns={[
          {
            label: "Client",
            render: (c) => (
              <>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-slate-500">
                  {[c.industry, c.location].filter(Boolean).join(" · ")}
                </p>
              </>
            ),
          },
          {
            label: "Plan",
            render: (c) =>
              c.plan && c.plan_status !== "None" ? (
                <>
                  <p>{c.plan}</p>
                  <p className="text-xs text-slate-500">
                    {money(c.plan_price)}/mo · {c.plan_status}
                  </p>
                </>
              ) : (
                <span className="text-slate-600">None</span>
              ),
          },
          { label: "Renewal", render: (c) => formatDate(c.renewal_date) },
          {
            label: "Health",
            render: (c) => {
              const s = healthScore(c);
              return s === null ? (
                <span className="text-slate-600">–</span>
              ) : (
                <Pill value={healthLabel(s)} />
              );
            },
          },
          { label: "Owed", align: "right", render: (c) => (owed[c.id] ? money(owed[c.id]) : "") },
          {
            label: "Last contact",
            render: (c) => <span className="text-slate-400">{formatDate(c.last_contact_at)}</span>,
          },
        ]}
      />
    </div>
  );
}

export function ContactsView() {
  const crm = useCrm();
  const names = useNames();
  const [term, setTerm] = useState("");
  const rows = crm.data.contacts
    .filter((c) =>
      matches(term, c.name, c.role, c.phone, c.email, names.company[c.company_id ?? ""]),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Clients"
        title="Contacts"
        description="The people at each client."
        actions={
          <>
            <ExportBtn
              onClick={() =>
                downloadCsv(
                  "contacts",
                  ["Name", "Client", "Role", "Phone", "Email", "Prefers"],
                  rows.map((c) => [
                    c.name,
                    names.company[c.company_id ?? ""] ?? "",
                    c.role,
                    c.phone,
                    c.email,
                    c.preferred_channel,
                  ]),
                )
              }
            />
            <NewBtn label="New contact" onClick={() => crm.openCreate("crm_contacts")} />
          </>
        }
      />
      <SearchBox value={term} onChange={setTerm} placeholder="Search contacts…" />
      <Table
        rows={rows}
        onRow={(c) => crm.open("crm_contacts", c.id)}
        empty="No contacts yet."
        columns={[
          {
            label: "Name",
            render: (c) => (
              <>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-slate-500">{c.role}</p>
              </>
            ),
          },
          { label: "Client", render: (c) => names.company[c.company_id ?? ""] ?? "" },
          { label: "Phone", render: (c) => c.phone },
          { label: "Email", render: (c) => c.email },
          {
            label: "Prefers",
            render: (c) => <span className="text-slate-400">{c.preferred_channel}</span>,
          },
        ]}
      />
    </div>
  );
}

export function DealsView() {
  const crm = useCrm();
  const names = useNames();
  const [tab, setTab] = useState<"open" | "won" | "lost">("open");
  const pick = {
    open: (s: string | null) => !isClosed(s),
    won: (s: string | null) => s === "Won",
    lost: (s: string | null) => s === "Lost",
  };
  const rows = crm.data.deals.filter((d) => pick[tab](d.stage));
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Sales"
        title="Deals"
        description="Work you are selling to an existing or converted client, such as an upgrade or a second project."
        actions={<NewBtn label="New deal" onClick={() => crm.openCreate("crm_deals")} />}
      />
      <Tabs
        value={tab}
        onChange={setTab}
        options={(["open", "won", "lost"] as const).map((id) => ({
          id,
          label: id[0]!.toUpperCase() + id.slice(1),
          count: crm.data.deals.filter((d) => pick[id](d.stage)).length,
        }))}
      />
      <Table
        rows={rows}
        onRow={(d) => crm.open("crm_deals", d.id)}
        empty="No deals here."
        columns={[
          {
            label: "Deal",
            render: (d) => (
              <>
                <p className="font-medium">{d.name}</p>
                <p className="text-xs text-slate-500">{d.service}</p>
              </>
            ),
          },
          { label: "Client", render: (d) => names.company[d.company_id ?? ""] ?? "" },
          { label: "Stage", render: (d) => <Pill value={d.stage} /> },
          { label: "Expected close", render: (d) => formatDate(d.expected_close) },
          { label: "Value", align: "right", render: (d) => money(d.value) },
          {
            label: "Weighted",
            align: "right",
            render: (d) => money(num(d.value) * stageWeight(d.stage)),
          },
        ]}
      />
    </div>
  );
}

export function ProjectsView() {
  const crm = useCrm();
  const names = useNames();
  const [tab, setTab] = useState<"active" | "done" | "all">("active");
  const pick = {
    active: (s: string | null) => s !== "Completed",
    done: (s: string | null) => s === "Completed",
    all: () => true,
  };
  const rows = crm.data.projects
    .filter((p) => pick[tab](p.status))
    .sort((a, b) => String(a.due_date ?? "9").localeCompare(String(b.due_date ?? "9")));
  const done = crm.data.projects.filter((p) => p.handed_over_on);
  const onTime = done.length ? done.filter((p) => !projectLate(p)).length / done.length : null;
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Delivery"
        title="Projects"
        description="Due dates, progress and real margin for client work."
        actions={<NewBtn label="New project" onClick={() => crm.openCreate("crm_projects")} />}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          label="Active projects"
          value={crm.data.projects.filter((p) => p.status !== "Completed").length}
        />
        <Stat
          label="Late"
          value={crm.data.projects.filter((p) => p.status !== "Completed" && projectLate(p)).length}
          tone="bad"
        />
        <Stat
          label="Handed over on time"
          value={onTime === null ? "–" : percent(onTime)}
          detail={`${done.length} handed over`}
        />
      </div>
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { id: "active", label: "Active" },
          { id: "done", label: "Completed" },
          { id: "all", label: "All" },
        ]}
      />
      <Table
        rows={rows}
        onRow={(p) => crm.open("crm_projects", p.id)}
        empty="No projects here."
        columns={[
          {
            label: "Project",
            render: (p) => (
              <>
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-slate-500">{names.company[p.company_id ?? ""] ?? ""}</p>
              </>
            ),
          },
          { label: "Stage", render: (p) => <Pill value={p.status} /> },
          {
            label: "Due",
            render: (p) => (
              <>
                {formatDate(p.due_date)} {projectLate(p) && <Pill value="Late" />}
              </>
            ),
          },
          {
            label: "Progress",
            render: (p) => (
              <div className="w-24">
                <div className="h-1.5 bg-slate-800">
                  <div
                    className="h-1.5 bg-primary"
                    style={{ width: `${Math.min(num(p.progress), 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">{num(p.progress)}%</p>
              </div>
            ),
          },
          { label: "Price", align: "right", render: (p) => (num(p.price) ? money(p.price) : "") },
          {
            label: "Margin",
            align: "right",
            render: (p) => {
              const m = projectMargin(p);
              return m === null ? (
                ""
              ) : (
                <span className={m < 0.5 ? "text-red-300" : ""}>{percent(m)}</span>
              );
            },
          },
        ]}
      />
    </div>
  );
}

export function TasksView() {
  const crm = useCrm();
  const names = useNames();
  const [tab, setTab] = useState<"due" | "upcoming" | "undated" | "done">("due");
  const now = today();
  const day = (d: string | null) => (d ? d.slice(0, 10) : "");
  const pick = {
    due: (t: (typeof crm.data.tasks)[number]) =>
      !t.completed && !!t.due_date && day(t.due_date) <= now,
    upcoming: (t: (typeof crm.data.tasks)[number]) =>
      !t.completed && !!t.due_date && day(t.due_date) > now,
    undated: (t: (typeof crm.data.tasks)[number]) => !t.completed && !t.due_date,
    done: (t: (typeof crm.data.tasks)[number]) => !!t.completed,
  };
  const rows = crm.data.tasks
    .filter(pick[tab])
    .sort((a, b) =>
      tab === "done"
        ? String(b.completed_at).localeCompare(String(a.completed_at))
        : day(a.due_date).localeCompare(day(b.due_date)),
    )
    .slice(0, tab === "done" ? 50 : undefined);
  const toggle = (id: string, completed: boolean) =>
    crm.update("crm_tasks", id, {
      completed: !completed,
      completed_at: completed ? null : new Date().toISOString(),
    });
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Work queue"
        title="Tasks"
        description="Tick tasks off as you finish them."
        actions={<NewBtn label="New task" onClick={() => crm.openCreate("crm_tasks")} />}
      />
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { id: "due", label: "Due now", count: crm.data.tasks.filter(pick.due).length },
          { id: "upcoming", label: "Upcoming", count: crm.data.tasks.filter(pick.upcoming).length },
          { id: "undated", label: "No date", count: crm.data.tasks.filter(pick.undated).length },
          { id: "done", label: "Done" },
        ]}
      />
      {rows.length ? (
        <div className="divide-y divide-slate-800 border border-slate-800 bg-slate-900">
          {rows.map((t) => (
            <div key={t.id} className="flex items-center gap-3 px-4">
              <input
                type="checkbox"
                aria-label={`Done: ${t.title}`}
                checked={!!t.completed}
                onChange={() => toggle(t.id, !!t.completed)}
                className="size-4 accent-[var(--primary)]"
              />
              <div className="min-w-0 flex-1">
                <ListRow
                  onClick={() => crm.open("crm_tasks", t.id)}
                  title={
                    <span className={t.completed ? "text-slate-500 line-through" : ""}>
                      {t.title}
                    </span>
                  }
                  meta={[
                    t.lead_id && names.lead[t.lead_id],
                    t.company_id && names.company[t.company_id],
                    t.project_id && names.project[t.project_id],
                    t.deal_id && names.deal[t.deal_id],
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  side={
                    <span className="flex items-center gap-2">
                      {t.priority === "High" && <Pill value="High" />}
                      <span
                        className={
                          !t.completed && t.due_date && day(t.due_date) < now
                            ? "text-red-300"
                            : "text-slate-400"
                        }
                      >
                        {formatDate(t.due_date)}
                      </span>
                    </span>
                  }
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty>No tasks here.</Empty>
      )}
    </div>
  );
}

export function QuotesView() {
  const crm = useCrm();
  const names = useNames();
  const [tab, setTab] = useState<"open" | "Accepted" | "Declined" | "all">("open");
  const rows = crm.data.quotes.filter((q) =>
    tab === "all"
      ? true
      : tab === "open"
        ? q.status === "Draft" || q.status === "Sent"
        : q.status === tab,
  );
  const now = today();
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Money"
        title="Quotes"
        description="Follow up every sent quote within two days. Accepted quotes become invoices in one click."
        actions={<NewBtn label="New quote" onClick={() => crm.openCreate("crm_quotes")} />}
      />
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { id: "open", label: "Open" },
          { id: "Accepted", label: "Accepted" },
          { id: "Declined", label: "Declined" },
          { id: "all", label: "All" },
        ]}
      />
      <Table
        rows={rows}
        onRow={(q) => crm.open("crm_quotes", q.id)}
        empty="No quotes here."
        columns={[
          {
            label: "Quote",
            render: (q) => (
              <>
                <p className="font-medium">{q.number}</p>
                <p className="text-xs text-slate-500">{q.title}</p>
              </>
            ),
          },
          {
            label: "Client",
            render: (q) => names.company[q.company_id ?? ""] ?? names.lead[q.lead_id ?? ""] ?? "",
          },
          {
            label: "Status",
            render: (q) => (
              <>
                {q.status === "Sent" && q.valid_until && q.valid_until < now ? (
                  <Badge tone="bad">Expired</Badge>
                ) : (
                  <Pill value={q.status} />
                )}
              </>
            ),
          },
          { label: "Sent", render: (q) => formatDate(q.sent_on) },
          { label: "Valid until", render: (q) => formatDate(q.valid_until) },
          { label: "Amount", align: "right", render: (q) => money(q.amount) },
        ]}
      />
    </div>
  );
}

type InvoiceTab = "unpaid" | "Overdue" | "Paid" | "Draft" | "all";
export function InvoicesView() {
  const crm = useCrm();
  const names = useNames();
  const [tab, setTab] = useState<InvoiceTab>("unpaid");
  const [term, setTerm] = useState("");
  const month = today().slice(0, 7);
  const pick = (state: string) =>
    tab === "all"
      ? true
      : tab === "unpaid"
        ? ["Sent", "Part Paid", "Overdue"].includes(state)
        : state === tab;
  const rows = crm.data.invoices
    .filter((i) => pick(invoiceState(i)))
    .filter((i) =>
      matches(term, i.number, names.company[i.company_id ?? ""], i.etims_number, i.notes),
    );
  const live = crm.data.invoices.filter((i) => i.status !== "Draft" && i.status !== "Cancelled");
  const outstanding = live.reduce((s, i) => s + invoiceBalance(i), 0);
  const overdue = live
    .filter((i) => invoiceState(i) === "Overdue")
    .reduce((s, i) => s + invoiceBalance(i), 0);
  const invoiced = crm.data.invoices
    .filter((i) => countsAsRevenue(i) && monthOf(i.issued_on ?? i.created_at) === month)
    .reduce((s, i) => s + num(i.amount), 0);
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Money"
        title="Invoices"
        description="Record payments against an invoice and its balance updates by itself. Overdue is worked out from the due date."
        actions={
          <>
            <ExportBtn
              onClick={() =>
                downloadCsv(
                  "invoices",
                  [
                    "Number",
                    "Client",
                    "Type",
                    "Issued",
                    "Due",
                    "Amount",
                    "Paid",
                    "Tax withheld",
                    "Balance",
                    "Status",
                    "eTIMS number",
                  ],
                  rows.map((i) => [
                    i.number,
                    names.company[i.company_id ?? ""] ?? "",
                    i.kind,
                    i.issued_on,
                    i.due_date,
                    num(i.amount),
                    num(i.paid),
                    num(i.tax_withheld),
                    invoiceBalance(i),
                    invoiceState(i),
                    i.etims_number,
                  ]),
                )
              }
            />
            <NewBtn label="New invoice" onClick={() => crm.openCreate("crm_invoices")} />
          </>
        }
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Outstanding" value={money(outstanding)} />
        <Stat label="Overdue" value={money(overdue)} tone={overdue ? "bad" : undefined} />
        <Stat
          label={`Invoiced in ${monthLabel(month)}`}
          value={money(invoiced)}
          detail="excludes pass-through costs"
        />
      </div>
      <Filters>
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            { id: "unpaid", label: "Unpaid" },
            { id: "Overdue", label: "Overdue" },
            { id: "Paid", label: "Paid" },
            { id: "Draft", label: "Drafts" },
            { id: "all", label: "All" },
          ]}
        />
        <SearchBox value={term} onChange={setTerm} placeholder="Search invoices…" />
      </Filters>
      <Table
        rows={rows}
        onRow={(i) => crm.open("crm_invoices", i.id)}
        empty="No invoices here."
        columns={[
          {
            label: "Invoice",
            render: (i) => (
              <>
                <p className="font-medium">{i.number}</p>
                <p className="text-xs text-slate-500">{i.kind}</p>
              </>
            ),
          },
          { label: "Client", render: (i) => names.company[i.company_id ?? ""] ?? "" },
          { label: "Due", render: (i) => formatDate(i.due_date) },
          { label: "Status", render: (i) => <Pill value={invoiceState(i)} /> },
          { label: "Amount", align: "right", render: (i) => money(i.amount) },
          {
            label: "Balance",
            align: "right",
            render: (i) => (
              <span className={invoiceState(i) === "Overdue" ? "text-red-300" : ""}>
                {money(invoiceBalance(i))}
              </span>
            ),
          },
        ]}
      />
    </div>
  );
}

export function PaymentsView() {
  const crm = useCrm();
  const names = useNames();
  const months = Array.from({ length: 12 }, (_, i) => addMonths(today().slice(0, 7), -i));
  const [month, setMonth] = useState(months[0]!);
  const rows = crm.data.payments
    .filter((p) => monthOf(p.date) === month)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const total = rows.reduce((s, p) => s + num(p.amount), 0);
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Money"
        title="Payments"
        description="Cash actually received. Record a payment from its invoice so the balance stays right."
        actions={
          <>
            <ExportBtn
              onClick={() =>
                downloadCsv(
                  `payments-${month}`,
                  ["Date", "Client", "Invoice", "Method", "Reference", "Amount"],
                  rows.map((p) => [
                    p.date,
                    names.company[p.company_id ?? ""] ?? "",
                    names.invoice[p.invoice_id] ?? "",
                    p.method,
                    p.reference,
                    num(p.amount),
                  ]),
                )
              }
            />
            <NewBtn label="Record payment" onClick={() => crm.openCreate("crm_payments")} />
          </>
        }
      />
      <Filters>
        <Choice
          label="Month"
          className="w-auto"
          value={month}
          options={months.map((m) => ({ id: m, label: monthLabel(m) }))}
          onChange={setMonth}
        />
        <span className="text-sm text-slate-400">
          {rows.length} payments · <b className="text-white">{money(total)}</b>
        </span>
      </Filters>
      <Table
        rows={rows}
        onRow={(p) => crm.open("crm_payments", p.id)}
        empty="No payments recorded in this month."
        columns={[
          { label: "Date", render: (p) => formatDate(p.date) },
          { label: "Client", render: (p) => names.company[p.company_id ?? ""] ?? "" },
          { label: "Invoice", render: (p) => names.invoice[p.invoice_id] ?? "" },
          { label: "Method", render: (p) => p.method },
          {
            label: "Reference",
            render: (p) => <span className="text-slate-400">{p.reference}</span>,
          },
          { label: "Amount", align: "right", render: (p) => money(p.amount) },
        ]}
      />
    </div>
  );
}

export function MessagesView() {
  const crm = useCrm();
  const names = useNames();
  const rows = [...crm.data.messages].sort(
    (a, b) =>
      Number(a.read) - Number(b.read) || String(b.created_at).localeCompare(String(a.created_at)),
  );
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Clients"
        title="Messages"
        description="A record of important messages sent and received. Unread inbound messages come first."
        actions={<NewBtn label="Log message" onClick={() => crm.openCreate("crm_messages")} />}
      />
      <Table
        rows={rows}
        onRow={(m) => crm.open("crm_messages", m.id)}
        empty="No messages logged."
        columns={[
          {
            label: "Client",
            render: (m) => (
              <>
                <p className="font-medium">{names.company[m.company_id ?? ""] ?? "No client"}</p>
                <p className="text-xs text-slate-500">{names.contact[m.contact_id ?? ""]}</p>
              </>
            ),
          },
          {
            label: "Message",
            render: (m) => (
              <>
                <p className={m.read ? "" : "font-semibold"}>{m.subject || m.body.slice(0, 60)}</p>
                <p className="max-w-md truncate text-xs text-slate-500">{m.body}</p>
              </>
            ),
          },
          { label: "Channel", render: (m) => `${m.direction} ${m.channel}` },
          {
            label: "When",
            render: (m) => (
              <>
                {formatDateTime(m.created_at)} {!m.read && <Badge tone="info">Unread</Badge>}
              </>
            ),
          },
        ]}
      />
    </div>
  );
}

export function ActivityView() {
  const crm = useCrm();
  const names = useNames();
  const [type, setType] = useState("");
  const rows = crm.data.activities.filter((a) => !type || a.type === type).slice(0, 200);
  const types = [...new Set(crm.data.activities.map((a) => a.type))].sort();
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="History"
        title="Activity"
        description="Every call, visit, message and stage change, newest first."
        actions={<NewBtn label="Log activity" onClick={() => crm.openCreate("crm_activities")} />}
      />
      <Choice
        label="Type"
        className="w-auto"
        value={type}
        options={types}
        blank="All types"
        onChange={setType}
      />
      {rows.length ? (
        <div className="divide-y divide-slate-800 border border-slate-800 bg-slate-900">
          {rows.map((a) => (
            <ListRow
              key={a.id}
              onClick={() =>
                a.lead_id
                  ? crm.open("crm_leads", a.lead_id)
                  : a.company_id
                    ? crm.open("crm_companies", a.company_id)
                    : crm.open("crm_activities", a.id)
              }
              title={`${a.type} · ${a.title}`}
              meta={[
                a.lead_id && names.lead[a.lead_id],
                a.company_id && names.company[a.company_id],
                a.project_id && names.project[a.project_id],
              ]
                .filter(Boolean)
                .join(" · ")}
              side={<span className="text-xs text-slate-500">{formatDateTime(a.created_at)}</span>}
            />
          ))}
        </div>
      ) : (
        <Empty>No activity yet.</Empty>
      )}
    </div>
  );
}

export function ReportsView() {
  const { data } = useCrm();
  const current = today().slice(0, 7);
  const months = Array.from({ length: 6 }, (_, i) => addMonths(current, i - 5));
  const [month, setMonth] = useState(current);
  const inMonth = (date: string | null | undefined, m = month) => monthOf(date) === m;
  const monthly = (m: string) => {
    const invoiced = data.invoices
      .filter((i) => countsAsRevenue(i) && inMonth(i.issued_on ?? i.created_at, m))
      .reduce((s, i) => s + num(i.amount), 0);
    const collected = data.payments
      .filter((p) => inMonth(p.date, m))
      .reduce((s, p) => s + num(p.amount), 0);
    const added = data.leads.filter((l) => inMonth(l.created_at, m)).length;
    const won = data.leads.filter((l) => l.status === "Won" && inMonth(l.closed_at, m)).length;
    const lost = data.leads.filter((l) => l.status === "Lost" && inMonth(l.closed_at, m)).length;
    const contacts = data.activities.filter(
      (a) => inMonth(a.created_at, m) && a.type !== "Note",
    ).length;
    return { invoiced, collected, added, won, lost, contacts };
  };
  const now = monthly(month);
  const trend = months.map((m) => ({ month: m, ...monthly(m) }));
  const peak = Math.max(1, ...trend.flatMap((t) => [t.invoiced, t.collected]));
  const winRate = now.won + now.lost ? now.won / (now.won + now.lost) : null;
  const sources = SOURCES.concat(
    [...new Set(data.leads.map((l) => l.source ?? "Not set"))].filter((s) => !SOURCES.includes(s)),
  )
    .map((source) => {
      const rows = data.leads.filter((l) => (l.source ?? "Not set") === source);
      const won = rows.filter((l) => l.status === "Won");
      const closed = rows.filter((l) => isClosed(l.status));
      return {
        id: source,
        source,
        leads: rows.length,
        won: won.length,
        value: won.reduce((s, l) => s + num(l.value), 0),
        rate: closed.length ? won.length / closed.length : null,
      };
    })
    .filter((row) => row.leads)
    .sort((a, b) => b.leads - a.leads);
  const stages = STAGE_NAMES.map((stage) => {
    const rows = data.leads.filter((l) => (l.status ?? "New") === stage);
    const value = rows.reduce((s, l) => s + num(l.value), 0);
    return { id: stage, stage, count: rows.length, value, weighted: value * stageWeight(stage) };
  });
  const recurring = data.companies.reduce((s, c) => s + activePlanPrice(c), 0);
  return (
    <div className="space-y-6">
      <PageHead
        eyebrow="Management"
        title="Reports"
        description="Invoiced is what you billed; collected is cash received. Pay bills from collected."
        actions={
          <Choice
            label="Month"
            className="w-auto"
            value={month}
            options={months
              .slice()
              .reverse()
              .map((m) => ({ id: m, label: monthLabel(m) }))}
            onChange={setMonth}
          />
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Invoiced"
          value={money(now.invoiced)}
          detail="excludes pass-through and drafts"
        />
        <Stat
          label="Collected"
          value={money(now.collected)}
          detail={now.invoiced ? `${percent(now.collected / now.invoiced)} of invoiced` : undefined}
        />
        <Stat label="Recurring revenue today" value={`${money(recurring)}/mo`} />
        <Stat label="Leads added" value={now.added} detail={`${now.contacts} contacts logged`} />
        <Stat label="Won" value={now.won} tone="good" />
        <Stat label="Lost" value={now.lost} />
        <Stat
          label="Win rate"
          value={winRate === null ? "–" : percent(winRate)}
          detail="won ÷ (won + lost)"
        />
      </div>

      <Panel title="Six months" detail="Grey bar: invoiced. Green bar: collected.">
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs text-slate-500">
              <tr>
                <th className="pb-2">Month</th>
                <th className="pb-2">Money</th>
                <th className="pb-2 text-right">Invoiced</th>
                <th className="pb-2 text-right">Collected</th>
                <th className="pb-2 text-right">Leads</th>
                <th className="pb-2 text-right">Won</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {trend.map((t) => (
                <tr key={t.month}>
                  <td className="py-2 pr-4">{monthLabel(t.month)}</td>
                  <td className="w-1/3 py-2 pr-4">
                    <div
                      className="h-2 bg-slate-500"
                      style={{ width: `${(t.invoiced / peak) * 100}%` }}
                    />
                    <div
                      className="mt-1 h-2 bg-primary"
                      style={{ width: `${(t.collected / peak) * 100}%` }}
                    />
                  </td>
                  <td className="py-2 text-right tabular-nums">{money(t.invoiced)}</td>
                  <td className="py-2 text-right tabular-nums">{money(t.collected)}</td>
                  <td className="py-2 text-right tabular-nums">{t.added}</td>
                  <td className="py-2 text-right tabular-nums">{t.won}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-6">
        <div className="space-y-3">
          <h3 className="font-semibold">Where leads come from</h3>
          <Table
            rows={sources}
            empty="No leads yet."
            columns={[
              { label: "Source", render: (r) => r.source },
              { label: "Leads", align: "right", render: (r) => r.leads },
              { label: "Won", align: "right", render: (r) => r.won },
              { label: "Win rate", align: "right", render: (r) => percent(r.rate) },
              { label: "Won value", align: "right", render: (r) => money(r.value) },
            ]}
          />
        </div>
        <div className="space-y-3">
          <h3 className="font-semibold">Pipeline by stage</h3>
          <Table
            rows={stages}
            empty=""
            columns={[
              { label: "Stage", render: (r) => r.stage },
              { label: "Leads", align: "right", render: (r) => r.count },
              { label: "Value", align: "right", render: (r) => money(r.value) },
              { label: "Weighted", align: "right", render: (r) => money(r.weighted) },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

export function SearchView() {
  const crm = useCrm();
  const names = useNames();
  const [term, setTerm] = useState("");
  const { data } = crm;
  const groups =
    term.trim().length < 2
      ? []
      : [
          {
            label: "Leads",
            table: "crm_leads" as const,
            rows: data.leads
              .filter((x) => matches(term, x.name, x.company, x.phone, x.email, x.area, x.notes))
              .map((x) => ({
                id: x.id,
                title: x.name,
                meta: [x.company, x.status].filter(Boolean).join(" · "),
              })),
          },
          {
            label: "Clients",
            table: "crm_companies" as const,
            rows: data.companies
              .filter((x) =>
                matches(term, x.name, x.industry, x.phone, x.email, x.kra_pin, x.notes),
              )
              .map((x) => ({
                id: x.id,
                title: x.name,
                meta: [x.industry, x.status].filter(Boolean).join(" · "),
              })),
          },
          {
            label: "Contacts",
            table: "crm_contacts" as const,
            rows: data.contacts
              .filter((x) => matches(term, x.name, x.role, x.phone, x.email))
              .map((x) => ({
                id: x.id,
                title: x.name,
                meta: [names.company[x.company_id ?? ""], x.phone].filter(Boolean).join(" · "),
              })),
          },
          {
            label: "Deals",
            table: "crm_deals" as const,
            rows: data.deals
              .filter((x) => matches(term, x.name, x.service))
              .map((x) => ({ id: x.id, title: x.name, meta: `${x.stage} · ${money(x.value)}` })),
          },
          {
            label: "Projects",
            table: "crm_projects" as const,
            rows: data.projects
              .filter((x) => matches(term, x.name, x.service, x.notes))
              .map((x) => ({ id: x.id, title: x.name, meta: x.status ?? "" })),
          },
          {
            label: "Quotes",
            table: "crm_quotes" as const,
            rows: data.quotes
              .filter((x) => matches(term, x.number, x.title))
              .map((x) => ({
                id: x.id,
                title: `${x.number} · ${x.title}`,
                meta: `${x.status} · ${money(x.amount)}`,
              })),
          },
          {
            label: "Invoices",
            table: "crm_invoices" as const,
            rows: data.invoices
              .filter((x) =>
                matches(term, x.number, x.etims_number, names.company[x.company_id ?? ""]),
              )
              .map((x) => ({
                id: x.id,
                title: x.number,
                meta: `${names.company[x.company_id ?? ""] ?? ""} · ${invoiceState(x)} · ${money(invoiceBalance(x))} due`,
              })),
          },
          {
            label: "Payments",
            table: "crm_payments" as const,
            rows: data.payments
              .filter((x) => matches(term, x.reference))
              .map((x) => ({
                id: x.id,
                title: x.reference ?? "",
                meta: `${formatDate(x.date)} · ${money(x.amount)}`,
              })),
          },
          {
            label: "Tasks",
            table: "crm_tasks" as const,
            rows: data.tasks
              .filter((x) => matches(term, x.title, x.description))
              .map((x) => ({ id: x.id, title: x.title, meta: formatDate(x.due_date) })),
          },
        ].filter((group) => group.rows.length);
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Find"
        title="Search"
        description="Names, phone numbers, M-Pesa codes, invoice numbers, notes."
      />
      <input
        autoFocus
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Type at least two characters…"
        aria-label="Search everything"
        className="w-full border border-slate-800 bg-slate-900 px-4 py-4 text-base outline-none focus:border-primary"
      />
      {term.trim().length >= 2 && !groups.length && <Empty>Nothing matches “{term}”.</Empty>}
      {groups.map((group) => (
        <Panel key={group.label} title={`${group.label} (${group.rows.length})`}>
          <div className="divide-y divide-slate-800">
            {group.rows.slice(0, 20).map((row) => (
              <ListRow
                key={row.id}
                onClick={() => crm.open(group.table, row.id)}
                title={row.title}
                meta={row.meta}
              />
            ))}
          </div>
        </Panel>
      ))}
    </div>
  );
}

type Inquiry = {
  id: string;
  user_id: string;
  service: string | null;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};
type Profile = {
  user_id: string;
  display_name: string;
  company: string | null;
  phone: string | null;
};
export function InquiriesView() {
  const crm = useCrm();
  const [rows, setRows] = useState<Inquiry[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"new" | "in_progress" | "resolved">("new");
  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("inquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) crm.setError(error.message);
      const list = (data as Inquiry[]) ?? [];
      setRows(list);
      const ids = [...new Set(list.map((r) => r.user_id))];
      if (ids.length) {
        const { data: people } = await supabase
          .from("profiles")
          .select("user_id,display_name,company,phone")
          .in("user_id", ids);
        setProfiles(Object.fromEntries(((people as Profile[]) ?? []).map((p) => [p.user_id, p])));
      }
      setLoading(false);
    };
    void load();
    // crm.setError is stable; loading once is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
    if (error) return crm.setError(error.message);
    setRows((current) => current.map((r) => (r.id === id ? { ...r, status } : r)));
  };
  const toLead = async (row: Inquiry) => {
    const person = profiles[row.user_id];
    try {
      const lead = await crm.create("crm_leads", {
        name: person?.display_name || "Website customer",
        company: person?.company,
        phone: person?.phone,
        source: "Customer inquiry",
        service_interest: null,
        status: "Engaged",
        permission: "Agreed",
        next_action: `Reply to inquiry: ${row.subject}`,
        next_follow_up: today(),
        notes: `${row.subject}\n\n${row.message}${row.service ? `\n\nService: ${row.service}` : ""}`,
        owner_id: crm.userId,
      });
      await setStatus(row.id, "in_progress");
      crm.open("crm_leads", lead.id);
    } catch (e) {
      crm.setError(e instanceof Error ? e.message : "Could not create the lead.");
    }
  };
  const shown = rows.filter((r) => r.status === tab);
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Sales"
        title="Customer inquiries"
        description="Requests sent from customer accounts on the website. Turn each one into a lead so it gets a follow-up date."
      />
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { id: "new", label: "New", count: rows.filter((r) => r.status === "new").length },
          {
            id: "in_progress",
            label: "In progress",
            count: rows.filter((r) => r.status === "in_progress").length,
          },
          {
            id: "resolved",
            label: "Resolved",
            count: rows.filter((r) => r.status === "resolved").length,
          },
        ]}
      />
      {loading ? (
        <p className="text-sm text-slate-400">Loading inquiries…</p>
      ) : !shown.length ? (
        <Empty>No inquiries here.</Empty>
      ) : (
        <div className="space-y-3">
          {shown.map((r) => {
            const p = profiles[r.user_id];
            return (
              <div key={r.id} className="border border-slate-800 bg-slate-900 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{r.subject}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {[
                        p?.display_name || "Unnamed customer",
                        p?.company,
                        p?.phone,
                        r.service,
                        formatDateTime(r.created_at),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Btn size="sm" variant="primary" onClick={() => toLead(r)}>
                      Create lead
                    </Btn>
                    <Choice
                      label="Inquiry status"
                      className="w-auto py-1.5"
                      value={r.status}
                      options={[
                        { id: "new", label: "New" },
                        { id: "in_progress", label: "In progress" },
                        { id: "resolved", label: "Resolved" },
                      ]}
                      onChange={(s) => setStatus(r.id, s)}
                    />
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{r.message}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
