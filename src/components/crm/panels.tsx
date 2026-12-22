import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ExternalLink, MessageCircle, Phone, Plus } from "lucide-react";
import { useCrm, useNames, type Row, type Values } from "@/lib/crm/data";
import {
  ACTIVITY_TYPES,
  SCORE_PARTS,
  STAGE_NAMES,
  activePlanPrice,
  daysBetween,
  followUpState,
  formatDate,
  formatDateTime,
  healthLabel,
  healthScore,
  invoiceBalance,
  invoiceState,
  isClosed,
  leadScore,
  money,
  monthLabel,
  nextNumber,
  num,
  percent,
  projectCost,
  projectLate,
  projectMargin,
  scoreGrade,
  stageWeight,
  today,
  type ActivityRow,
  type Company,
  type Deal,
  type Invoice,
  type Lead,
  type Project,
  type Quote,
  type TableName,
} from "@/lib/crm/model";
import { RecordForm, SPECS } from "./record-form";
import {
  Badge,
  Btn,
  Choice,
  ConfirmBtn,
  Detail,
  Drawer,
  Empty,
  Label,
  Pill,
  inputClass,
} from "./ui";

/** Kenyan numbers in 07…, 01… or +254… form, as a wa.me link. */
export function whatsappLink(phone: string | null, text = "") {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 9) return null;
  const international = digits.startsWith("254") ? digits : `254${digits.replace(/^0/, "")}`;
  return `https://wa.me/${international}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

function ContactLinks({ phone, email }: { phone: string | null; email: string | null }) {
  const wa = whatsappLink(phone);
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {phone && (
        <a
          href={`tel:${phone.replace(/\s/g, "")}`}
          className="inline-flex items-center gap-1 hover:text-white"
        >
          <Phone className="size-3.5" />
          {phone}
        </a>
      )}
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-primary"
        >
          <MessageCircle className="size-3.5" />
          WhatsApp
        </a>
      )}
      {email && (
        <a href={`mailto:${email}`} className="hover:text-white">
          {email}
        </a>
      )}
    </span>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function Stats({ items }: { items: [string, ReactNode, (string | undefined)?][] }) {
  return (
    <div className="grid grid-cols-2 gap-px border border-slate-800 bg-slate-800 sm:grid-cols-3">
      {items.map(([label, value, detail]) => (
        <div key={label} className="bg-slate-900 p-4">
          <p className="text-xs text-slate-500">{label}</p>
          <p className="mt-1 font-semibold tabular-nums">{value}</p>
          {detail && <p className="mt-0.5 text-xs text-slate-500">{detail}</p>}
        </div>
      ))}
    </div>
  );
}

type Item = { id: string; title: ReactNode; meta?: ReactNode; side?: ReactNode; table: TableName };
function Related({ items, empty }: { items: Item[]; empty: string }) {
  const { open } = useCrm();
  if (!items.length) return <Empty>{empty}</Empty>;
  return (
    <div className="divide-y divide-slate-800 border border-slate-800 bg-slate-900">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => open(item.table, item.id)}
          className="flex w-full items-start justify-between gap-3 p-3 text-left hover:bg-white/[0.03]"
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium">{item.title}</span>
            {item.meta && <span className="mt-0.5 block text-xs text-slate-500">{item.meta}</span>}
          </span>
          {item.side && <span className="shrink-0 text-right text-sm">{item.side}</span>}
        </button>
      ))}
    </div>
  );
}

function Timeline({ rows }: { rows: ActivityRow[] }) {
  const { open } = useCrm();
  if (!rows.length) return <Empty>No history yet. Log your first contact above.</Empty>;
  return (
    <ol className="space-y-3">
      {rows.map((row) => (
        <li key={row.id}>
          <button
            onClick={() => open("crm_activities", row.id)}
            className="w-full border-l-2 border-primary/40 pl-3 text-left hover:border-primary"
          >
            <p className="text-sm">
              <span className="font-semibold">{row.type}</span> · {row.title}
            </p>
            {row.body && row.body !== row.title && (
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-400">{row.body}</p>
            )}
            <p className="mt-1 text-xs text-slate-500">{formatDateTime(row.created_at)}</p>
          </button>
        </li>
      ))}
    </ol>
  );
}

const QUICK_DATES: [string, number][] = [
  ["Today", 0],
  ["+1 day", 1],
  ["+3 days", 3],
  ["+1 week", 7],
  ["+2 weeks", 14],
];

/** Records a conversation and, for a lead, the next step in one go. */
function LogContact({ lead, company }: { lead?: Lead; company?: Company }) {
  const crm = useCrm();
  const [type, setType] = useState("Call");
  const [note, setNote] = useState("");
  const [nextAction, setNextAction] = useState(lead?.next_action ?? "");
  const [nextDate, setNextDate] = useState(today(3));
  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (!note.trim()) return crm.setError("Write what happened before saving.");
    setSaving(true);
    try {
      await crm.log({
        type,
        title: note.trim().split("\n")[0]!.slice(0, 120),
        body: note.trim(),
        lead_id: lead?.id ?? null,
        company_id: company?.id ?? lead?.company_id ?? null,
        contact_id: lead?.contact_id ?? null,
      });
      const now = new Date().toISOString();
      if (lead) {
        const patch: Values = {
          last_contacted_at: now,
          touches: num(lead.touches) + 1,
          next_action: nextAction.trim() || null,
          next_follow_up: nextDate || null,
        };
        if (lead.status === "New") patch["status"] = "Contacted";
        await crm.update("crm_leads", lead.id, patch);
      }
      const companyId = company?.id ?? lead?.company_id;
      if (companyId) await crm.update("crm_companies", companyId, { last_contact_at: now });
      setNote("");
      crm.flash("Contact logged.");
    } catch (e) {
      crm.setError(e instanceof Error ? e.message : "Could not log the contact.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="space-y-3 border border-slate-800 bg-slate-900 p-4">
      <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
        <Choice label="Contact type" value={type} options={ACTIVITY_TYPES} onChange={setType} />
        <textarea
          aria-label="What happened"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What happened? e.g. Called, interested in Shop Launch, wants price for 40 laptops"
          className={inputClass}
        />
      </div>
      {lead && (
        <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
          <input
            aria-label="Next action"
            value={nextAction}
            onChange={(e) => setNextAction(e.target.value)}
            placeholder="Next action, e.g. Send demo and call back"
            className={inputClass}
          />
          <input
            aria-label="Next follow-up date"
            type="date"
            value={nextDate}
            onChange={(e) => setNextDate(e.target.value)}
            className={inputClass}
          />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {lead ? (
          <div className="flex flex-wrap gap-1">
            {QUICK_DATES.map(([label, days]) => (
              <Btn key={label} size="sm" variant="ghost" onClick={() => setNextDate(today(days))}>
                {label}
              </Btn>
            ))}
          </div>
        ) : (
          <span />
        )}
        <Btn variant="primary" size="sm" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Log contact"}
        </Btn>
      </div>
    </div>
  );
}

function QuickTask({ link }: { link: Values }) {
  const crm = useCrm();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(today(1));
  const add = async () => {
    if (!title.trim()) return;
    try {
      await crm.create("crm_tasks", {
        title: title.trim(),
        due_date: due || null,
        priority: "Medium",
        created_by: crm.userId,
        assigned_to: crm.userId,
        ...link,
      });
      setTitle("");
    } catch (e) {
      crm.setError(e instanceof Error ? e.message : "Could not add the task.");
    }
  };
  return (
    <div className="mt-2 flex gap-2">
      <input
        aria-label="New task"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && add()}
        placeholder="Add a task…"
        className={inputClass}
      />
      <input
        aria-label="Task due date"
        type="date"
        value={due}
        onChange={(e) => setDue(e.target.value)}
        className={`${inputClass} w-40`}
      />
      <Btn onClick={add} aria-label="Add task">
        <Plus />
      </Btn>
    </div>
  );
}

function Tasks({ link }: { link: Values }) {
  const crm = useCrm();
  const [key, id] = Object.entries(link)[0]!;
  const rows = crm.data.tasks
    .filter((task) => (task as unknown as Values)[key] === id)
    .sort(
      (a, b) =>
        Number(a.completed) - Number(b.completed) ||
        String(a.due_date).localeCompare(String(b.due_date)),
    );
  return (
    <>
      {rows.length > 0 && (
        <div className="divide-y divide-slate-800 border border-slate-800 bg-slate-900">
          {rows.map((task) => (
            <div key={task.id} className="flex items-center gap-3 p-3">
              <input
                type="checkbox"
                aria-label={`Done: ${task.title}`}
                checked={!!task.completed}
                onChange={() =>
                  crm.update("crm_tasks", task.id, {
                    completed: !task.completed,
                    completed_at: task.completed ? null : new Date().toISOString(),
                  })
                }
                className="size-4 accent-[var(--primary)]"
              />
              <button
                onClick={() => crm.open("crm_tasks", task.id)}
                className={`flex-1 text-left text-sm ${task.completed ? "text-slate-500 line-through" : ""}`}
              >
                {task.title}
              </button>
              <span className="text-xs text-slate-500">{formatDate(task.due_date)}</span>
            </div>
          ))}
        </div>
      )}
      <QuickTask link={link} />
    </>
  );
}

function Editable({ table, row, children }: { table: TableName; row: Row; children: ReactNode }) {
  const [editing, setEditing] = useState(false);
  return (
    <Section
      title="Details"
      action={
        <Btn size="sm" onClick={() => setEditing(!editing)}>
          {editing ? "Close" : "Edit"}
        </Btn>
      }
    >
      {editing ? (
        <RecordForm
          table={table}
          row={row}
          onSaved={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      ) : (
        children
      )}
    </Section>
  );
}

function DeleteRecord({
  table,
  id,
  warning,
}: {
  table: TableName;
  id: string;
  warning?: string | undefined;
}) {
  const crm = useCrm();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
      <p className="text-xs text-slate-500">{warning ?? "Deleting cannot be undone."}</p>
      <ConfirmBtn
        label={`Delete ${SPECS[table].noun}`}
        confirm="Yes, delete permanently"
        onConfirm={async () => {
          try {
            await crm.remove(table, id);
            crm.close();
            crm.flash(`Deleted ${SPECS[table].noun}.`);
          } catch (e) {
            crm.setError(e instanceof Error ? e.message : "Could not delete.");
          }
        }}
      />
    </div>
  );
}

const detailGrid = "grid gap-4 border border-slate-800 bg-slate-900 p-4 sm:grid-cols-2";

function LeadPanel({ lead }: { lead: Lead }) {
  const crm = useCrm();
  const names = useNames();
  const [lostReason, setLostReason] = useState("");
  const [askLost, setAskLost] = useState(false);
  const score = leadScore(lead);
  const state = followUpState(lead);
  const history = crm.data.activities.filter((a) => a.lead_id === lead.id);

  const setStage = async (status: string) => {
    if (status === "Lost") return setAskLost(true);
    await crm.update("crm_leads", lead.id, {
      status,
      closed_at: isClosed(status) ? new Date().toISOString() : null,
    });
    await crm.log({
      type: "Note",
      title: `Stage moved to ${status}`,
      lead_id: lead.id,
      company_id: lead.company_id,
    });
  };
  const markLost = async () => {
    await crm.update("crm_leads", lead.id, {
      status: "Lost",
      lost_reason: lostReason.trim() || null,
      closed_at: new Date().toISOString(),
      next_follow_up: null,
    });
    await crm.log({
      type: "Note",
      title: `Marked lost${lostReason ? `: ${lostReason}` : ""}`,
      lead_id: lead.id,
    });
    setAskLost(false);
  };
  const setScore = (key: string, value: string) =>
    crm.update("crm_leads", lead.id, { [key]: value === "" ? null : Number(value) });

  const convert = async () => {
    try {
      const name = lead.company || lead.name;
      const company = await crm.create("crm_companies", {
        name,
        phone: lead.phone,
        email: lead.email,
        industry: lead.segment,
        location: lead.area,
        source: lead.source,
        status: lead.status === "Won" ? "Customer" : "Prospect",
        created_by: crm.userId,
      });
      const contact = await crm.create("crm_contacts", {
        company_id: company.id,
        name: lead.name,
        role: lead.contact_role,
        phone: lead.phone,
        email: lead.email,
        preferred_channel: "WhatsApp",
        created_by: crm.userId,
      });
      const deal = await crm.create("crm_deals", {
        company_id: company.id,
        lead_id: lead.id,
        name: lead.service_interest
          ? `${lead.service_interest} for ${name}`
          : `Project for ${name}`,
        value: num(lead.value),
        service: lead.service_interest,
        stage:
          lead.status === "Lost" ? "Qualified" : lead.status === "New" ? "Qualified" : lead.status,
        owner_id: crm.userId,
      });
      await crm.update("crm_leads", lead.id, {
        company_id: company.id,
        contact_id: contact.id,
        deal_id: deal.id,
      });
      await crm.log({
        type: "Note",
        title: "Converted to client",
        lead_id: lead.id,
        company_id: company.id,
        deal_id: deal.id,
      });
      crm.flash(`${name} is now a client record.`);
      crm.open("crm_companies", company.id);
    } catch (e) {
      crm.setError(e instanceof Error ? e.message : "Could not convert the lead.");
    }
  };

  return (
    <Drawer
      title={lead.name}
      onClose={crm.close}
      subtitle={
        <div className="space-y-1">
          <p>{[lead.company, lead.contact_role, lead.area].filter(Boolean).join(" · ")}</p>
          <ContactLinks phone={lead.phone} email={lead.email} />
        </div>
      }
      badges={
        <>
          <Pill value={lead.status} />
          {state && <Pill value={state} />}
          {score !== null && (
            <Badge tone={score >= 60 ? "good" : "neutral"}>
              Score {score} · {scoreGrade(score)}
            </Badge>
          )}
          {lead.permission === "Do not contact" && <Pill value="Do not contact" />}
        </>
      }
    >
      <Section title="Next step">
        <div className="space-y-3 border border-slate-800 bg-slate-900 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Label text="Stage">
              <Choice value={lead.status ?? "New"} options={STAGE_NAMES} onChange={setStage} />
            </Label>
            <Label text="Next follow-up">
              <input
                type="date"
                value={lead.next_follow_up ?? ""}
                onChange={(e) =>
                  crm.update("crm_leads", lead.id, { next_follow_up: e.target.value || null })
                }
                className={inputClass}
              />
            </Label>
          </div>
          <p className="text-sm">
            <span className="text-slate-500">Next action: </span>
            {lead.next_action || <span className="text-slate-500">none set</span>}
          </p>
          {askLost && (
            <div className="flex gap-2">
              <input
                autoFocus
                aria-label="Why was it lost"
                value={lostReason}
                onChange={(e) => setLostReason(e.target.value)}
                placeholder="Why was it lost? e.g. price, timing, chose another supplier"
                className={inputClass}
              />
              <Btn variant="danger" onClick={markLost}>
                Mark lost
              </Btn>
              <Btn onClick={() => setAskLost(false)}>Cancel</Btn>
            </div>
          )}
          {lead.status === "Lost" && lead.lost_reason && (
            <p className="text-sm text-slate-400">Lost because: {lead.lost_reason}</p>
          )}
        </div>
      </Section>

      {lead.permission !== "Do not contact" && (
        <Section title="Log a contact">
          <LogContact lead={lead} />
        </Section>
      )}

      <Section
        title="Lead score"
        action={
          <span className="text-sm font-semibold">
            {score ?? "Not scored"}
            {score !== null && ` / 100 · ${scoreGrade(score)}`}
          </span>
        }
      >
        <div className="grid grid-cols-2 gap-3 border border-slate-800 bg-slate-900 p-4 sm:grid-cols-5">
          {SCORE_PARTS.map((part) => (
            <Label key={part.key} text={part.label} hint={`/${part.max}`}>
              <Choice
                value={lead[part.key] === null ? "" : String(lead[part.key])}
                blank="–"
                options={Array.from({ length: part.max / 5 + 1 }, (_, i) => String(i * 5))}
                onChange={(value) => setScore(part.key, value)}
              />
            </Label>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          70+ hot: call today. 60–69 qualified: book discovery. 40–59 nurture. Below 40 park for 90
          days.
        </p>
      </Section>

      <Section
        title="Client record"
        action={
          lead.company_id ? (
            <Btn size="sm" onClick={() => crm.open("crm_companies", lead.company_id!)}>
              Open client
            </Btn>
          ) : (
            <Btn size="sm" variant="primary" onClick={convert}>
              Convert to client
            </Btn>
          )
        }
      >
        <p className="text-sm text-slate-400">
          {lead.company_id
            ? `Linked to ${names.company[lead.company_id] ?? "a client"}${lead.deal_id ? ` · deal: ${names.deal[lead.deal_id] ?? ""}` : ""}.`
            : "Converting creates a client, a contact and a deal from this lead, and keeps the lead's history."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn
            size="sm"
            onClick={() =>
              crm.openCreate("crm_quotes", {
                lead_id: lead.id,
                company_id: lead.company_id,
                deal_id: lead.deal_id,
                title: lead.service_interest ?? "",
                amount: num(lead.value) || null,
              })
            }
          >
            Create quote
          </Btn>
        </div>
      </Section>

      <Section title="Tasks">
        <Tasks link={{ lead_id: lead.id }} />
      </Section>

      <Editable table="crm_leads" row={lead}>
        <div className={detailGrid}>
          <Detail label="Estimated value">{money(lead.value)}</Detail>
          <Detail label="Source">{lead.source}</Detail>
          <Detail label="Segment">{lead.segment}</Detail>
          <Detail label="Service of interest">{lead.service_interest}</Detail>
          <Detail label="Touches">{String(num(lead.touches))}</Detail>
          <Detail label="Last contacted">{formatDateTime(lead.last_contacted_at)}</Detail>
          <Detail label="Permission">{lead.permission}</Detail>
          <Detail label="Added">{formatDate(lead.created_at)}</Detail>
          {lead.observation && (
            <div className="sm:col-span-2">
              <Detail label="What you noticed">{lead.observation}</Detail>
            </div>
          )}
          {lead.notes && (
            <div className="sm:col-span-2">
              <Detail label="Notes">
                <span className="whitespace-pre-wrap">{lead.notes}</span>
              </Detail>
            </div>
          )}
        </div>
      </Editable>

      <Section title="History">
        <Timeline rows={history} />
      </Section>
      <DeleteRecord
        table="crm_leads"
        id={lead.id}
        warning="Deleting a lead also deletes its history and tasks."
      />
    </Drawer>
  );
}

function ClientPanel({ company }: { company: Company }) {
  const crm = useCrm();
  const { data } = crm;
  const id = company.id;
  const contacts = data.contacts.filter((c) => c.company_id === id);
  const deals = data.deals.filter((d) => d.company_id === id);
  const projects = data.projects.filter((p) => p.company_id === id);
  const invoices = data.invoices.filter((i) => i.company_id === id);
  const quotes = data.quotes.filter((q) => q.company_id === id);
  const payments = data.payments.filter((p) => p.company_id === id);
  const history = data.activities.filter((a) => a.company_id === id);
  const messages = data.messages.filter((m) => m.company_id === id);
  const owed = invoices
    .filter((i) => i.status !== "Cancelled" && i.status !== "Draft")
    .reduce((s, i) => s + invoiceBalance(i), 0);
  const paid = payments.reduce((s, p) => s + num(p.amount), 0);
  const healthy = healthScore(company);
  const renewalDays = company.renewal_date ? daysBetween(today(), company.renewal_date) : null;
  const [addingContact, setAddingContact] = useState(false);

  return (
    <Drawer
      title={company.name}
      onClose={crm.close}
      subtitle={
        <div className="space-y-1">
          <p>
            {[company.industry, company.location, company.kra_pin && `PIN ${company.kra_pin}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <ContactLinks phone={company.phone} email={company.email} />
        </div>
      }
      badges={
        <>
          <Pill value={company.status === "Active" ? "Customer" : company.status} />
          {company.plan_status && company.plan_status !== "None" && (
            <Badge tone={company.plan_status === "Active" ? "good" : "warn"}>
              {company.plan ?? "Plan"} · {company.plan_status}
            </Badge>
          )}
          {healthy !== null && <Pill value={healthLabel(healthy)} />}
        </>
      }
    >
      <Stats
        items={[
          [
            "Monthly plan",
            activePlanPrice(company) ? money(activePlanPrice(company)) : "None",
            company.plan ?? undefined,
          ],
          [
            "Renewal",
            company.renewal_date ? formatDate(company.renewal_date) : "Not set",
            renewalDays !== null
              ? renewalDays < 0
                ? `${-renewalDays} days ago`
                : `in ${renewalDays} days`
              : undefined,
          ],
          ["Health", healthy === null ? "Not scored" : `${healthy}/10 · ${healthLabel(healthy)}`],
          ["Owed now", money(owed)],
          ["Paid to date", money(paid)],
          [
            "Last contact",
            company.last_contact_at ? formatDate(company.last_contact_at) : "Never logged",
          ],
        ]}
      />

      <Section title="Log a contact">
        <LogContact company={company} />
      </Section>

      <Section
        title={`Contacts (${contacts.length})`}
        action={
          <Btn size="sm" onClick={() => setAddingContact(!addingContact)}>
            {addingContact ? "Close" : "Add contact"}
          </Btn>
        }
      >
        {addingContact && (
          <div className="mb-3 border border-slate-800 bg-slate-900 p-4">
            <RecordForm
              table="crm_contacts"
              defaults={{ company_id: id }}
              fields={["name", "role", "phone", "email", "preferred_channel"]}
              onSaved={() => setAddingContact(false)}
              onCancel={() => setAddingContact(false)}
            />
          </div>
        )}
        <Related
          empty="No contacts yet."
          items={contacts.map((c) => ({
            id: c.id,
            table: "crm_contacts",
            title: c.name,
            meta: <ContactLinks phone={c.phone} email={c.email} />,
            side: <span className="text-xs text-slate-500">{c.role}</span>,
          }))}
        />
      </Section>

      <Section
        title="Money"
        action={
          <div className="flex gap-2">
            <Btn size="sm" onClick={() => crm.openCreate("crm_quotes", { company_id: id })}>
              New quote
            </Btn>
            {activePlanPrice(company) > 0 && (
              <Btn
                size="sm"
                onClick={() =>
                  crm.openCreate("crm_invoices", {
                    company_id: id,
                    kind: "Monthly plan",
                    amount: activePlanPrice(company),
                    notes: `${company.plan ?? "Monthly plan"}, ${monthLabel(today().slice(0, 7))}`,
                  })
                }
              >
                Bill this month's plan
              </Btn>
            )}
            <Btn
              size="sm"
              variant="primary"
              onClick={() => crm.openCreate("crm_invoices", { company_id: id })}
            >
              New invoice
            </Btn>
          </div>
        }
      >
        <Related
          empty="No invoices or quotes yet."
          items={[
            ...invoices.map((i) => ({
              id: i.id,
              table: "crm_invoices" as const,
              title: `${i.number} · ${i.kind}`,
              meta: `Due ${formatDate(i.due_date)} · ${money(i.amount)}`,
              side: (
                <span className="space-y-1 text-right">
                  <Pill value={invoiceState(i)} />
                  <span className="block text-xs text-slate-400">
                    {money(invoiceBalance(i))} due
                  </span>
                </span>
              ),
            })),
            ...quotes.map((q) => ({
              id: q.id,
              table: "crm_quotes" as const,
              title: `${q.number} · ${q.title}`,
              meta: `Quote · ${money(q.amount)}`,
              side: <Pill value={q.status} />,
            })),
          ]}
        />
      </Section>

      <Section
        title="Deals and projects"
        action={
          <div className="flex gap-2">
            <Btn size="sm" onClick={() => crm.openCreate("crm_deals", { company_id: id })}>
              New deal
            </Btn>
            <Btn size="sm" onClick={() => crm.openCreate("crm_projects", { company_id: id })}>
              New project
            </Btn>
          </div>
        }
      >
        <Related
          empty="No deals or projects yet."
          items={[
            ...deals.map((d) => ({
              id: d.id,
              table: "crm_deals" as const,
              title: d.name,
              meta: `Deal · ${money(d.value)}`,
              side: <Pill value={d.stage} />,
            })),
            ...projects.map((p) => ({
              id: p.id,
              table: "crm_projects" as const,
              title: p.name,
              meta: `Project · due ${formatDate(p.due_date) || "not set"} · ${num(p.progress)}%`,
              side: <Pill value={projectLate(p) ? "Late" : p.status} />,
            })),
          ]}
        />
      </Section>

      <Section title="Tasks">
        <Tasks link={{ company_id: id }} />
      </Section>

      <Editable table="crm_companies" row={company}>
        <div className={detailGrid}>
          <Detail label="Source">{company.source}</Detail>
          <Detail label="Website">
            {company.website && (
              <a
                className="inline-flex items-center gap-1 text-primary"
                href={
                  company.website.startsWith("http")
                    ? company.website
                    : `https://${company.website}`
                }
                target="_blank"
                rel="noreferrer"
              >
                {company.website}
                <ExternalLink className="size-3" />
              </a>
            )}
          </Detail>
          <Detail label="Plan">
            {company.plan
              ? `${company.plan} · ${money(company.plan_price)} · ${company.plan_status}`
              : ""}
          </Detail>
          <Detail label="Plan started">{formatDate(company.plan_start)}</Detail>
          {company.notes && (
            <div className="sm:col-span-2">
              <Detail label="Notes">
                <span className="whitespace-pre-wrap">{company.notes}</span>
              </Detail>
            </div>
          )}
        </div>
      </Editable>

      <Section
        title="History"
        action={
          <Btn size="sm" onClick={() => crm.openCreate("crm_messages", { company_id: id })}>
            Log message
          </Btn>
        }
      >
        {messages.length > 0 && (
          <div className="mb-4">
            <Related
              empty=""
              items={messages.map((m) => ({
                id: m.id,
                table: "crm_messages" as const,
                title: `${m.direction} ${m.channel}${m.subject ? ` · ${m.subject}` : ""}`,
                meta: m.body.slice(0, 120),
                side: <span className="text-xs text-slate-500">{formatDate(m.created_at)}</span>,
              }))}
            />
          </div>
        )}
        <Timeline rows={history} />
      </Section>
      <DeleteRecord
        table="crm_companies"
        id={id}
        warning="Deleting a client also deletes its contacts, projects, quotes, invoices, payments and history."
      />
    </Drawer>
  );
}

function DealPanel({ deal }: { deal: Deal }) {
  const crm = useCrm();
  const names = useNames();
  const project = crm.data.projects.find((p) => p.deal_id === deal.id);
  const setStage = async (stage: string) => {
    await crm.update("crm_deals", deal.id, {
      stage,
      closed_at: isClosed(stage) ? new Date().toISOString() : null,
    });
    await crm.log({
      type: "Note",
      title: `Deal "${deal.name}" moved to ${stage}`,
      deal_id: deal.id,
      company_id: deal.company_id,
    });
  };
  const startProject = async () => {
    const row = await crm.create("crm_projects", {
      name: deal.name,
      company_id: deal.company_id,
      deal_id: deal.id,
      service: deal.service,
      price: num(deal.value),
      status: "Onboarding",
      start_date: today(),
      progress: 0,
      owner_id: crm.userId,
    });
    crm.open("crm_projects", row.id);
  };
  return (
    <Drawer
      title={deal.name}
      onClose={crm.close}
      subtitle={deal.company_id ? names.company[deal.company_id] : "No client linked"}
      badges={<Pill value={deal.stage} />}
    >
      <Stats
        items={[
          ["Value", money(deal.value)],
          [
            "Weighted",
            money(num(deal.value) * stageWeight(deal.stage)),
            "Value × stage likelihood",
          ],
          ["Expected close", formatDate(deal.expected_close) || "Not set"],
        ]}
      />
      <Section title="Stage">
        <div className="flex flex-wrap gap-3">
          <Choice
            className="sm:w-56"
            label="Stage"
            value={deal.stage ?? "New"}
            options={STAGE_NAMES}
            onChange={setStage}
          />
          {deal.stage === "Won" &&
            (project ? (
              <Btn onClick={() => crm.open("crm_projects", project.id)}>Open project</Btn>
            ) : (
              <Btn variant="primary" onClick={startProject}>
                Start project
              </Btn>
            ))}
          <Btn
            onClick={() =>
              crm.openCreate("crm_quotes", {
                deal_id: deal.id,
                company_id: deal.company_id,
                title: deal.name,
                amount: num(deal.value) || null,
              })
            }
          >
            Create quote
          </Btn>
        </div>
      </Section>
      <Section title="Tasks">
        <Tasks link={{ deal_id: deal.id }} />
      </Section>
      <Section title="Edit">
        <RecordForm table="crm_deals" row={deal} />
      </Section>
      {deal.company_id && (
        <Btn onClick={() => crm.open("crm_companies", deal.company_id!)}>Open client</Btn>
      )}
      <DeleteRecord table="crm_deals" id={deal.id} />
    </Drawer>
  );
}

function ProjectPanel({ project }: { project: Project }) {
  const crm = useCrm();
  const names = useNames();
  const deliverables = crm.data.deliverables
    .filter((d) => d.project_id === project.id)
    .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
  const invoices = crm.data.invoices.filter((i) => i.project_id === project.id);
  const [newItem, setNewItem] = useState("");
  const margin = projectMargin(project);
  const late = projectLate(project);
  const handOver = async () => {
    await crm.update("crm_projects", project.id, {
      status: "Completed",
      progress: 100,
      handed_over_on: today(),
    });
    await crm.log({
      type: "Note",
      title: `Project "${project.name}" handed over`,
      project_id: project.id,
      company_id: project.company_id,
    });
    crm.flash("Handed over. Next: send the satisfaction survey and offer a monthly plan.");
  };
  const addItem = async () => {
    if (!newItem.trim()) return;
    await crm.create("crm_project_deliverables", {
      project_id: project.id,
      title: newItem.trim(),
      status: "Pending",
    });
    setNewItem("");
  };
  return (
    <Drawer
      title={project.name}
      onClose={crm.close}
      subtitle={[project.company_id && names.company[project.company_id], project.service]
        .filter(Boolean)
        .join(" · ")}
      badges={
        <>
          <Pill value={project.status} />
          {late && <Pill value="Late" />}
        </>
      }
    >
      <Stats
        items={[
          ["Price", money(project.price)],
          [
            "Direct cost",
            money(projectCost(project)),
            `${num(project.actual_hours ?? project.estimated_hours)} h${project.actual_hours === null ? " (estimate)" : ""}`,
          ],
          [
            "Margin",
            margin === null ? "Add a price" : percent(margin),
            margin !== null && margin < 0.5 ? "Below the 50% floor" : undefined,
          ],
          ["Due", formatDate(project.due_date) || "Not set", late ? "Late" : undefined],
          ["Progress", `${num(project.progress)}%`],
          ["Handed over", formatDate(project.handed_over_on) || "Not yet"],
        ]}
      />
      <div className="flex flex-wrap gap-2">
        {project.status !== "Completed" && (
          <Btn variant="primary" onClick={handOver}>
            Mark handed over
          </Btn>
        )}
        <Btn
          onClick={() =>
            crm.openCreate("crm_invoices", {
              company_id: project.company_id,
              project_id: project.id,
            })
          }
        >
          New invoice
        </Btn>
        {project.company_id && (
          <Btn onClick={() => crm.open("crm_companies", project.company_id!)}>Open client</Btn>
        )}
      </div>
      <Section
        title={`Deliverables (${deliverables.filter((d) => d.status === "Done").length}/${deliverables.length})`}
      >
        {deliverables.length > 0 && (
          <div className="divide-y divide-slate-800 border border-slate-800 bg-slate-900">
            {deliverables.map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-3">
                <input
                  type="checkbox"
                  aria-label={`Done: ${item.title}`}
                  checked={item.status === "Done"}
                  onChange={() =>
                    crm.update("crm_project_deliverables", item.id, {
                      status: item.status === "Done" ? "Pending" : "Done",
                    })
                  }
                  className="size-4 accent-[var(--primary)]"
                />
                <span
                  className={`flex-1 text-sm ${item.status === "Done" ? "text-slate-500 line-through" : ""}`}
                >
                  {item.title}
                </span>
                <ConfirmBtn
                  size="sm"
                  label="Remove"
                  confirm="Remove?"
                  onConfirm={() => crm.remove("crm_project_deliverables", item.id)}
                />
              </div>
            ))}
          </div>
        )}
        <div className="mt-2 flex gap-2">
          <input
            aria-label="New deliverable"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addItem()}
            placeholder="Add a deliverable, e.g. Home page design approved"
            className={inputClass}
          />
          <Btn onClick={addItem} aria-label="Add deliverable">
            <Plus />
          </Btn>
        </div>
      </Section>
      <Section title="Tasks">
        <Tasks link={{ project_id: project.id }} />
      </Section>
      {invoices.length > 0 && (
        <Section title="Invoices">
          <Related
            empty=""
            items={invoices.map((i) => ({
              id: i.id,
              table: "crm_invoices" as const,
              title: i.number,
              meta: money(i.amount),
              side: <Pill value={invoiceState(i)} />,
            }))}
          />
        </Section>
      )}
      <Section title="Edit">
        <RecordForm table="crm_projects" row={project} />
      </Section>
      <DeleteRecord
        table="crm_projects"
        id={project.id}
        warning="Deleting a project also deletes its deliverables and tasks."
      />
    </Drawer>
  );
}

function InvoicePanel({ invoice }: { invoice: Invoice }) {
  const crm = useCrm();
  const names = useNames();
  const payments = crm.data.payments.filter((p) => p.invoice_id === invoice.id);
  const balance = invoiceBalance(invoice);
  const state = invoiceState(invoice);
  const client = invoice.company_id
    ? crm.data.companies.find((c) => c.id === invoice.company_id)
    : undefined;
  const contact = crm.data.contacts.find((c) => c.company_id === invoice.company_id && c.phone);
  const reminder = whatsappLink(
    contact?.phone ?? client?.phone ?? null,
    `Hello${contact ? ` ${contact.name.split(" ")[0]}` : ""}, a reminder that invoice ${invoice.number} has KSh ${balance.toLocaleString("en-KE")} outstanding${invoice.due_date ? `, due ${formatDate(invoice.due_date)}` : ""}. Thank you. Mackdish Solutions`,
  );
  return (
    <Drawer
      title={`Invoice ${invoice.number}`}
      onClose={crm.close}
      subtitle={`${invoice.company_id ? names.company[invoice.company_id] : "No client"} · ${invoice.kind}`}
      badges={<Pill value={state} />}
    >
      <Stats
        items={[
          ["Amount", money(invoice.amount)],
          ["Paid", money(invoice.paid)],
          ["Tax withheld", money(invoice.tax_withheld)],
          ["Balance", money(balance)],
          ["Issued", formatDate(invoice.issued_on) || "Not set"],
          ["Due", formatDate(invoice.due_date) || "Not set"],
        ]}
      />
      {balance > 0 && state !== "Draft" && state !== "Cancelled" && (
        <Section title="Record a payment">
          <div className="border border-slate-800 bg-slate-900 p-4">
            <RecordForm
              key={`${invoice.id}-${payments.length}`}
              table="crm_payments"
              defaults={{
                invoice_id: invoice.id,
                company_id: invoice.company_id,
                amount: balance,
                method: "M-Pesa",
                date: today(),
              }}
              fields={["amount", "method", "reference", "date"]}
              submitLabel="Record payment"
            />
          </div>
          {reminder && (
            <a
              href={reminder}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            >
              <MessageCircle className="size-4" /> Open a WhatsApp reminder to{" "}
              {contact?.name ?? client?.name}
            </a>
          )}
        </Section>
      )}
      <Section title={`Payments (${payments.length})`}>
        {payments.length ? (
          <div className="divide-y divide-slate-800 border border-slate-800 bg-slate-900">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <span>
                  {formatDate(p.date)} · {p.method}
                  {p.reference ? ` · ${p.reference}` : ""}
                </span>
                <span className="flex items-center gap-3 tabular-nums">
                  {money(p.amount)}
                  <ConfirmBtn
                    size="sm"
                    label="Delete"
                    confirm="Delete?"
                    onConfirm={() => crm.remove("crm_payments", p.id)}
                  />
                </span>
              </div>
            ))}
          </div>
        ) : (
          <Empty>No payments yet.</Empty>
        )}
        {num(invoice.paid) > payments.reduce((s, p) => s + num(p.amount), 0) && (
          <p className="mt-2 text-xs text-slate-500">
            Part of the paid amount was entered before payments were tracked one by one.
          </p>
        )}
      </Section>
      <Section title="Edit">
        <RecordForm table="crm_invoices" row={invoice} />
      </Section>
      {invoice.company_id && (
        <Btn onClick={() => crm.open("crm_companies", invoice.company_id!)}>Open client</Btn>
      )}
      <DeleteRecord
        table="crm_invoices"
        id={invoice.id}
        warning="Deleting an invoice also deletes its payments."
      />
    </Drawer>
  );
}

function QuotePanel({ quote }: { quote: Quote }) {
  const crm = useCrm();
  const names = useNames();
  const invoice = crm.data.invoices.find((i) => i.quote_id === quote.id);
  const setStatus = async (status: string) => {
    const patch: Values = { status };
    if (status === "Sent") patch["sent_on"] = quote.sent_on ?? today();
    if (status === "Accepted" || status === "Declined") patch["decided_on"] = today();
    await crm.update("crm_quotes", quote.id, patch);
    if (status === "Accepted" && quote.deal_id)
      await crm.update("crm_deals", quote.deal_id, {
        stage: "Won",
        closed_at: new Date().toISOString(),
      });
    await crm.log({
      type: "Proposal",
      title: `Quote ${quote.number} ${status.toLowerCase()}`,
      company_id: quote.company_id,
      lead_id: quote.lead_id,
      deal_id: quote.deal_id,
    });
  };
  const toInvoice = async () => {
    const row = await crm.create("crm_invoices", {
      number: nextNumber(
        "INV",
        crm.data.invoices.map((i) => i.number),
      ),
      company_id: quote.company_id,
      quote_id: quote.id,
      amount: num(quote.amount),
      kind: "Project",
      status: "Sent",
      issued_on: today(),
      due_date: today(7),
      notes: quote.title,
    });
    crm.open("crm_invoices", row.id);
  };
  const expired = quote.status === "Sent" && quote.valid_until && quote.valid_until < today();
  return (
    <Drawer
      title={`${quote.number} · ${quote.title}`}
      onClose={crm.close}
      subtitle={
        quote.company_id
          ? names.company[quote.company_id]
          : quote.lead_id
            ? names.lead[quote.lead_id]
            : "No client"
      }
      badges={
        <>
          <Pill value={quote.status} />
          {expired && <Badge tone="bad">Expired</Badge>}
        </>
      }
    >
      <Stats
        items={[
          ["Amount", money(quote.amount)],
          ["Valid until", formatDate(quote.valid_until) || "Not set"],
          ["Sent", formatDate(quote.sent_on) || "Not yet"],
        ]}
      />
      <div className="flex flex-wrap gap-2">
        {quote.status === "Draft" && <Btn onClick={() => setStatus("Sent")}>Mark sent</Btn>}
        {quote.status !== "Accepted" && (
          <Btn variant="primary" onClick={() => setStatus("Accepted")}>
            Accepted
          </Btn>
        )}
        {quote.status !== "Declined" && <Btn onClick={() => setStatus("Declined")}>Declined</Btn>}
        {invoice ? (
          <Btn onClick={() => crm.open("crm_invoices", invoice.id)}>
            Open invoice {invoice.number}
          </Btn>
        ) : (
          <Btn
            onClick={toInvoice}
            disabled={!quote.company_id}
            title={quote.company_id ? undefined : "Link a client first"}
          >
            Create invoice
          </Btn>
        )}
      </div>
      {quote.scope && (
        <p className="whitespace-pre-wrap border border-slate-800 bg-slate-900 p-4 text-sm">
          {quote.scope}
        </p>
      )}
      <Section title="Edit">
        <RecordForm table="crm_quotes" row={quote} />
      </Section>
      <DeleteRecord table="crm_quotes" id={quote.id} />
    </Drawer>
  );
}

function GenericPanel({ table, row }: { table: TableName; row: Row }) {
  const crm = useCrm();
  const names = useNames();
  const values = row as Values;
  const title = String(
    values["name"] ?? values["title"] ?? values["number"] ?? values["subject"] ?? SPECS[table].noun,
  );
  const links: [string, TableName, string][] = [
    ["company_id", "crm_companies", "Open client"],
    ["lead_id", "crm_leads", "Open lead"],
    ["invoice_id", "crm_invoices", "Open invoice"],
    ["project_id", "crm_projects", "Open project"],
    ["deal_id", "crm_deals", "Open deal"],
  ];
  const subtitle =
    table === "crm_payments"
      ? `${money(num(values["amount"] as number))} · ${names.invoice[String(values["invoice_id"])] ?? ""}`
      : table === "crm_messages"
        ? `${values["direction"]} ${values["channel"]} · ${formatDateTime(String(values["created_at"]))}`
        : undefined;
  return (
    <Drawer
      title={table === "crm_payments" ? "Payment" : title}
      subtitle={subtitle}
      onClose={crm.close}
    >
      {table === "crm_tasks" && (
        <Btn
          variant="primary"
          onClick={() =>
            crm.update("crm_tasks", row.id, {
              completed: !values["completed"],
              completed_at: values["completed"] ? null : new Date().toISOString(),
            })
          }
        >
          {values["completed"] ? "Mark not done" : "Mark done"}
        </Btn>
      )}
      {table === "crm_messages" && !values["read"] && (
        <Btn onClick={() => crm.update("crm_messages", row.id, { read: true })}>Mark read</Btn>
      )}
      {table === "crm_messages" && (
        <p className="whitespace-pre-wrap border border-slate-800 bg-slate-900 p-4 text-sm">
          {String(values["body"])}
        </p>
      )}
      <RecordForm key={row.id} table={table} row={row} />
      <div className="flex flex-wrap gap-2">
        {links
          .filter(([key]) => values[key])
          .map(([key, target, label]) => (
            <Btn key={key} size="sm" onClick={() => crm.open(target, String(values[key]))}>
              {label}
            </Btn>
          ))}
      </div>
      <DeleteRecord
        table={table}
        id={row.id}
        warning={
          table === "crm_payments"
            ? "Deleting a payment takes it off the invoice's paid total."
            : undefined
        }
      />
    </Drawer>
  );
}

/** The one side panel that shows whichever record is open. */
export function RecordPanel() {
  const crm = useCrm();
  const opened = crm.opened;
  const row = useMemo(() => {
    if (!opened || !("id" in opened)) return null;
    const key = {
      crm_leads: "leads",
      crm_companies: "companies",
      crm_contacts: "contacts",
      crm_deals: "deals",
      crm_tasks: "tasks",
      crm_activities: "activities",
      crm_messages: "messages",
      crm_projects: "projects",
      crm_project_deliverables: "deliverables",
      crm_quotes: "quotes",
      crm_invoices: "invoices",
      crm_payments: "payments",
    }[opened.table];
    return (
      (crm.data[key as keyof typeof crm.data] as Row[]).find((item) => item.id === opened.id) ??
      null
    );
  }, [opened, crm.data]);

  if (!opened) return null;
  if ("create" in opened) {
    const spec = SPECS[opened.table];
    const openAfter: TableName[] = [
      "crm_leads",
      "crm_companies",
      "crm_projects",
      "crm_invoices",
      "crm_quotes",
      "crm_deals",
    ];
    return (
      <Drawer title={`New ${spec.noun}`} onClose={crm.close}>
        <RecordForm
          table={opened.table}
          defaults={opened.create}
          onCancel={crm.close}
          onSaved={(saved) =>
            openAfter.includes(opened.table) ? crm.open(opened.table, saved.id) : crm.close()
          }
        />
      </Drawer>
    );
  }
  if (!row)
    return (
      <Drawer title="Record not found" onClose={crm.close}>
        <Empty>This record no longer exists. It may have been deleted.</Empty>
      </Drawer>
    );
  switch (opened.table) {
    case "crm_leads":
      return <LeadPanel lead={row as unknown as Lead} />;
    case "crm_companies":
      return <ClientPanel company={row as unknown as Company} />;
    case "crm_deals":
      return <DealPanel deal={row as unknown as Deal} />;
    case "crm_projects":
      return <ProjectPanel project={row as unknown as Project} />;
    case "crm_invoices":
      return <InvoicePanel invoice={row as unknown as Invoice} />;
    case "crm_quotes":
      return <QuotePanel quote={row as unknown as Quote} />;
    default:
      return <GenericPanel table={opened.table} row={row} />;
  }
}
