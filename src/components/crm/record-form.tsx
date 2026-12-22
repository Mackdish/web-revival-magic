import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useCrm, type Row, type Values } from "@/lib/crm/data";
import {
  ACTIVITY_TYPES,
  CHANNELS,
  COMPANY_STATUSES,
  INVOICE_KINDS,
  INVOICE_STATUSES,
  PAYMENT_METHODS,
  PERMISSIONS,
  PLANS,
  PLAN_STATUSES,
  PRIORITIES,
  PROJECT_STAGES,
  QUOTE_STATUSES,
  SEGMENTS,
  SERVICES,
  SOURCES,
  STAGE_NAMES,
  invoiceBalance,
  money,
  nextNumber,
  today,
  type TableName,
} from "@/lib/crm/model";
import { cn } from "@/lib/utils";
import { Btn, Choice, Label, inputClass } from "./ui";

type Relation = "companies" | "contacts" | "leads" | "deals" | "projects" | "invoices" | "quotes";
export type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "email" | "tel" | "url" | "select" | "relation";
  options?: readonly string[] | { id: string; label: string }[];
  relation?: Relation;
  required?: boolean;
  /** Empty means 0, for columns that cannot be blank. */
  zero?: boolean;
  min?: number;
  max?: number;
  wide?: boolean;
  hint?: string;
  show?: (values: Record<string, string>) => boolean;
};
type Spec = {
  noun: string;
  fields: FieldDef[];
  /** Columns set to the signed-in user when a record is created. */
  stamp?: string[];
  defaults?: (data: ReturnType<typeof useCrm>["data"]) => Values;
  /** Fill related fields when one changes, such as a plan's price. */
  effects?: (
    key: string,
    value: string,
    values: Record<string, string>,
    data: ReturnType<typeof useCrm>["data"],
  ) => Record<string, string>;
};

const HEALTH = [
  { id: "2", label: "2 · Good" },
  { id: "1", label: "1 · Watch" },
  { id: "0", label: "0 · Problem" },
];
const health = (key: string, label: string): FieldDef => ({
  key,
  label: `Health: ${label}`,
  type: "select",
  options: HEALTH,
});

export const SPECS: Record<TableName, Spec> = {
  crm_leads: {
    noun: "lead",
    stamp: ["owner_id"],
    defaults: () => ({ status: "New", permission: "Not asked", next_follow_up: today() }),
    fields: [
      { key: "name", label: "Contact name", required: true },
      { key: "company", label: "Business name" },
      { key: "contact_role", label: "Role", hint: "Owner, manager…" },
      { key: "phone", label: "Phone / WhatsApp", type: "tel" },
      { key: "email", label: "Email", type: "email" },
      { key: "area", label: "Area or building" },
      { key: "segment", label: "Segment", type: "select", options: SEGMENTS },
      { key: "source", label: "Source", type: "select", options: SOURCES },
      { key: "service_interest", label: "Service of interest", type: "select", options: SERVICES },
      { key: "value", label: "Estimated value (KSh)", type: "number", zero: true, min: 0 },
      { key: "status", label: "Stage", type: "select", options: STAGE_NAMES, required: true },
      { key: "permission", label: "Permission to message", type: "select", options: PERMISSIONS },
      { key: "next_action", label: "Next action", wide: true },
      { key: "next_follow_up", label: "Next follow-up", type: "date" },
      {
        key: "lost_reason",
        label: "Why lost",
        show: (values) => values["status"] === "Lost",
      },
      { key: "observation", label: "What you noticed", type: "textarea", wide: true },
      { key: "notes", label: "Notes", type: "textarea", wide: true },
    ],
  },
  crm_companies: {
    noun: "client",
    stamp: ["created_by"],
    defaults: () => ({ status: "Prospect", plan_status: "None" }),
    effects: (key, value, values) => {
      const plan = PLANS.find((item) => item.name === value);
      return key === "plan" &&
        plan &&
        plan.price &&
        (!values["plan_price"] || values["plan_price"] === "0")
        ? { plan_price: String(plan.price) }
        : {};
    },
    fields: [
      { key: "name", label: "Business name", required: true },
      { key: "status", label: "Status", type: "select", options: COMPANY_STATUSES },
      { key: "industry", label: "Industry" },
      { key: "phone", label: "Phone", type: "tel" },
      { key: "email", label: "Email", type: "email" },
      { key: "website", label: "Website" },
      { key: "location", label: "Location" },
      { key: "kra_pin", label: "KRA PIN", hint: "for invoices" },
      { key: "source", label: "Source", type: "select", options: SOURCES },
      { key: "plan", label: "Monthly plan", type: "select", options: PLANS.map((p) => p.name) },
      { key: "plan_price", label: "Plan price (KSh a month)", type: "number", zero: true, min: 0 },
      { key: "plan_status", label: "Plan status", type: "select", options: PLAN_STATUSES },
      { key: "plan_start", label: "Plan started", type: "date" },
      { key: "renewal_date", label: "Renewal date", type: "date" },
      health("health_payment", "payment"),
      health("health_contact", "contact"),
      health("health_usage", "use"),
      health("health_results", "results"),
      health("health_satisfaction", "satisfaction"),
      { key: "notes", label: "Notes", type: "textarea", wide: true },
    ],
  },
  crm_contacts: {
    noun: "contact",
    stamp: ["created_by"],
    defaults: () => ({ preferred_channel: "WhatsApp" }),
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "company_id", label: "Client", type: "relation", relation: "companies" },
      { key: "role", label: "Role" },
      { key: "phone", label: "Phone / WhatsApp", type: "tel" },
      { key: "email", label: "Email", type: "email" },
      {
        key: "preferred_channel",
        label: "Prefers",
        type: "select",
        options: ["WhatsApp", "Phone", "Email"],
      },
    ],
  },
  crm_deals: {
    noun: "deal",
    stamp: ["owner_id"],
    defaults: () => ({ stage: "Qualified" }),
    fields: [
      { key: "name", label: "Deal name", required: true },
      { key: "company_id", label: "Client", type: "relation", relation: "companies" },
      { key: "stage", label: "Stage", type: "select", options: STAGE_NAMES },
      { key: "value", label: "Value (KSh)", type: "number", zero: true, min: 0 },
      { key: "service", label: "Service", type: "select", options: SERVICES },
      { key: "expected_close", label: "Expected close", type: "date" },
      { key: "lead_id", label: "From lead", type: "relation", relation: "leads" },
      { key: "lost_reason", label: "Why lost", show: (values) => values["stage"] === "Lost" },
      { key: "notes", label: "Notes", type: "textarea", wide: true },
    ],
  },
  crm_tasks: {
    noun: "task",
    stamp: ["created_by", "assigned_to"],
    defaults: () => ({ priority: "Medium", due_date: today() }),
    fields: [
      { key: "title", label: "Task", required: true, wide: true },
      { key: "due_date", label: "Due", type: "date" },
      { key: "priority", label: "Priority", type: "select", options: PRIORITIES },
      { key: "lead_id", label: "Lead", type: "relation", relation: "leads" },
      { key: "company_id", label: "Client", type: "relation", relation: "companies" },
      { key: "project_id", label: "Project", type: "relation", relation: "projects" },
      { key: "deal_id", label: "Deal", type: "relation", relation: "deals" },
      { key: "description", label: "Details", type: "textarea", wide: true },
    ],
  },
  crm_projects: {
    noun: "project",
    stamp: ["owner_id"],
    defaults: () => ({ status: "Not Started", start_date: today(), progress: 0 }),
    fields: [
      { key: "name", label: "Project name", required: true },
      { key: "company_id", label: "Client", type: "relation", relation: "companies" },
      { key: "service", label: "Service", type: "select", options: SERVICES },
      { key: "status", label: "Stage", type: "select", options: PROJECT_STAGES },
      { key: "start_date", label: "Start", type: "date" },
      { key: "due_date", label: "Due", type: "date" },
      { key: "progress", label: "Progress (%)", type: "number", zero: true, min: 0, max: 100 },
      { key: "price", label: "Price (KSh)", type: "number", zero: true, min: 0 },
      { key: "estimated_hours", label: "Estimated hours", type: "number", min: 0 },
      { key: "actual_hours", label: "Actual hours", type: "number", min: 0 },
      { key: "outside_cost", label: "Outside costs (KSh)", type: "number", zero: true, min: 0 },
      { key: "handed_over_on", label: "Handed over on", type: "date" },
      { key: "satisfaction", label: "Client score (0–10)", type: "number", min: 0, max: 10 },
      { key: "deal_id", label: "From deal", type: "relation", relation: "deals" },
      { key: "notes", label: "Notes", type: "textarea", wide: true },
    ],
  },
  crm_project_deliverables: {
    noun: "deliverable",
    defaults: () => ({ status: "Pending" }),
    fields: [
      { key: "title", label: "Deliverable", required: true, wide: true },
      { key: "status", label: "Status", type: "select", options: ["Pending", "Done"] },
      { key: "due_date", label: "Due", type: "date" },
      { key: "description", label: "Details", type: "textarea", wide: true },
    ],
  },
  crm_quotes: {
    noun: "quote",
    defaults: (data) => ({
      number: nextNumber(
        "QT",
        data.quotes.map((quote) => quote.number),
      ),
      status: "Draft",
      valid_until: today(14),
    }),
    fields: [
      { key: "number", label: "Quote number", required: true },
      { key: "title", label: "Title", required: true },
      { key: "company_id", label: "Client", type: "relation", relation: "companies" },
      { key: "lead_id", label: "Lead", type: "relation", relation: "leads" },
      { key: "deal_id", label: "Deal", type: "relation", relation: "deals" },
      { key: "amount", label: "Amount (KSh)", type: "number", zero: true, min: 0 },
      { key: "status", label: "Status", type: "select", options: QUOTE_STATUSES },
      { key: "valid_until", label: "Valid until", type: "date" },
      { key: "sent_on", label: "Sent on", type: "date" },
      { key: "decided_on", label: "Decided on", type: "date" },
      { key: "scope", label: "Scope and exclusions", type: "textarea", wide: true },
    ],
  },
  crm_invoices: {
    noun: "invoice",
    defaults: (data) => ({
      number: nextNumber(
        "INV",
        data.invoices.map((invoice) => invoice.number),
      ),
      kind: "Project",
      status: "Sent",
      issued_on: today(),
      due_date: today(7),
    }),
    fields: [
      { key: "number", label: "Invoice number", required: true },
      {
        key: "company_id",
        label: "Client",
        type: "relation",
        relation: "companies",
        required: true,
      },
      { key: "kind", label: "Type", type: "select", options: INVOICE_KINDS },
      { key: "amount", label: "Amount (KSh)", type: "number", zero: true, min: 0, required: true },
      { key: "issued_on", label: "Issued", type: "date" },
      { key: "due_date", label: "Due", type: "date" },
      { key: "status", label: "Status", type: "select", options: INVOICE_STATUSES },
      {
        key: "tax_withheld",
        label: "Tax withheld by client (KSh)",
        type: "number",
        zero: true,
        min: 0,
      },
      { key: "etims_number", label: "eTIMS invoice number" },
      { key: "project_id", label: "Project", type: "relation", relation: "projects" },
      { key: "quote_id", label: "From quote", type: "relation", relation: "quotes" },
      { key: "notes", label: "Notes", type: "textarea", wide: true },
    ],
  },
  crm_payments: {
    noun: "payment",
    stamp: ["created_by"],
    defaults: () => ({ method: "M-Pesa", date: today() }),
    effects: (key, value, _values, data) => {
      if (key !== "invoice_id") return {};
      const invoice = data.invoices.find((item) => item.id === value);
      return invoice
        ? { company_id: invoice.company_id ?? "", amount: String(invoiceBalance(invoice) || "") }
        : {};
    },
    fields: [
      {
        key: "invoice_id",
        label: "Invoice",
        type: "relation",
        relation: "invoices",
        required: true,
      },
      { key: "amount", label: "Amount (KSh)", type: "number", required: true, min: 1 },
      { key: "method", label: "Method", type: "select", options: PAYMENT_METHODS, required: true },
      { key: "reference", label: "Reference", hint: "M-Pesa code or bank ref" },
      { key: "date", label: "Date received", type: "date" },
    ],
  },
  crm_messages: {
    noun: "message",
    stamp: ["created_by"],
    defaults: () => ({ channel: "WhatsApp", direction: "Outbound" }),
    fields: [
      { key: "company_id", label: "Client", type: "relation", relation: "companies" },
      { key: "contact_id", label: "Contact", type: "relation", relation: "contacts" },
      { key: "channel", label: "Channel", type: "select", options: CHANNELS, required: true },
      {
        key: "direction",
        label: "Direction",
        type: "select",
        options: ["Inbound", "Outbound"],
        required: true,
      },
      { key: "subject", label: "Subject", wide: true },
      { key: "body", label: "Message", type: "textarea", required: true, wide: true },
    ],
  },
  crm_activities: {
    noun: "activity",
    stamp: ["created_by"],
    defaults: () => ({ type: "Call" }),
    fields: [
      { key: "type", label: "Type", type: "select", options: ACTIVITY_TYPES, required: true },
      { key: "title", label: "What happened", required: true },
      { key: "lead_id", label: "Lead", type: "relation", relation: "leads" },
      { key: "company_id", label: "Client", type: "relation", relation: "companies" },
      { key: "contact_id", label: "Contact", type: "relation", relation: "contacts" },
      { key: "project_id", label: "Project", type: "relation", relation: "projects" },
      { key: "body", label: "Notes", type: "textarea", wide: true },
    ],
  },
};

const asText = (value: unknown) => (value === null || value === undefined ? "" : String(value));

export function RecordForm({
  table,
  row,
  defaults,
  fields,
  submitLabel,
  onSaved,
  onCancel,
}: {
  table: TableName;
  row?: Row;
  defaults?: Values;
  fields?: string[];
  submitLabel?: string;
  onSaved?: (row: Row) => void;
  onCancel?: () => void;
}) {
  const crm = useCrm();
  const { data } = crm;
  const spec = SPECS[table];
  const shown = fields ? spec.fields.filter((field) => fields.includes(field.key)) : spec.fields;
  const [values, setValues] = useState<Record<string, string>>(() => {
    const start: Values = row ?? { ...spec.defaults?.(data), ...defaults };
    const state: Record<string, string> = {};
    for (const [key, value] of Object.entries(start)) state[key] = asText(value);
    return state;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const relations = useMemo(() => {
    const company = Object.fromEntries(data.companies.map((c) => [c.id, c.name]));
    return {
      companies: data.companies.map((c) => ({ id: c.id, label: c.name })),
      contacts: data.contacts.map((c) => ({
        id: c.id,
        label: c.company_id ? `${c.name} · ${company[c.company_id] ?? ""}` : c.name,
      })),
      leads: data.leads.map((l) => ({
        id: l.id,
        label: l.company ? `${l.name} · ${l.company}` : l.name,
      })),
      deals: data.deals.map((d) => ({ id: d.id, label: d.name })),
      projects: data.projects.map((p) => ({ id: p.id, label: p.name })),
      invoices: data.invoices.map((i) => ({
        id: i.id,
        label: `${i.number} · ${company[i.company_id ?? ""] ?? "No client"} · ${money(invoiceBalance(i))} due`,
      })),
      quotes: data.quotes.map((q) => ({ id: q.id, label: `${q.number} · ${q.title}` })),
    };
  }, [data]);

  const set = (key: string, value: string) =>
    setValues((current) => {
      const next = { ...current, [key]: value };
      return { ...next, ...spec.effects?.(key, value, next, data) };
    });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const payload: Values = {};
    // On create, hidden defaults (such as a parent id) are saved too.
    if (!row) {
      for (const [key, value] of Object.entries(values)) payload[key] = value === "" ? null : value;
      for (const key of spec.stamp ?? []) payload[key] = crm.userId;
    }
    for (const field of shown) {
      if (field.show && !field.show(values)) continue;
      const raw = (values[field.key] ?? "").trim();
      if (field.required && !raw) {
        setError(`${field.label} is required.`);
        return;
      }
      if (field.type === "number" || field.options === HEALTH) {
        if (raw === "") payload[field.key] = field.zero ? 0 : null;
        else {
          const number = Number(raw);
          if (!Number.isFinite(number)) {
            setError(`${field.label} must be a number.`);
            return;
          }
          payload[field.key] = number;
        }
      } else payload[field.key] = raw === "" ? null : raw;
    }
    // Numbers that arrived as text through defaults.
    for (const field of spec.fields)
      if (field.type === "number" && typeof payload[field.key] === "string")
        payload[field.key] = Number(payload[field.key]);
    setSaving(true);
    try {
      const saved = row
        ? await crm.update(table, row.id, payload)
        : await crm.create(table, payload);
      crm.flash(row ? `Saved ${spec.noun}.` : `Created ${spec.noun}.`);
      onSaved?.(saved);
    } catch (e) {
      setError(e instanceof Error ? e.message : `Could not save the ${spec.noun}.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {shown
          .filter((field) => !field.show || field.show(values))
          .map((field) => {
            const value = values[field.key] ?? "";
            const label = field.required ? `${field.label} *` : field.label;
            let control;
            if (field.type === "textarea")
              control = (
                <textarea
                  rows={3}
                  value={value}
                  onChange={(e) => set(field.key, e.target.value)}
                  className={inputClass}
                />
              );
            else if (field.type === "select" || field.type === "relation")
              control = (
                <Choice
                  value={value}
                  options={field.type === "relation" ? relations[field.relation!] : field.options!}
                  onChange={(next) => set(field.key, next)}
                  blank={field.required ? "Choose…" : "None"}
                />
              );
            else
              control = (
                <input
                  type={field.type ?? "text"}
                  value={value}
                  min={field.min}
                  max={field.max}
                  step={field.type === "number" ? "any" : undefined}
                  onChange={(e) => set(field.key, e.target.value)}
                  className={inputClass}
                />
              );
            return (
              <Label
                key={field.key}
                text={label}
                hint={field.hint}
                className={cn(field.wide && "sm:col-span-2")}
              >
                {control}
              </Label>
            );
          })}
      </div>
      {error && (
        <p role="alert" className="border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Btn onClick={onCancel} disabled={saving}>
            Cancel
          </Btn>
        )}
        <Btn type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving…" : (submitLabel ?? (row ? "Save changes" : `Create ${spec.noun}`))}
        </Btn>
      </div>
    </form>
  );
}
