import type { Tables } from "@/integrations/supabase/types";

export type Lead = Tables<"crm_leads">;
export type Company = Tables<"crm_companies">;
export type Contact = Tables<"crm_contacts">;
export type Deal = Tables<"crm_deals">;
export type Task = Tables<"crm_tasks">;
export type ActivityRow = Tables<"crm_activities">;
export type Message = Tables<"crm_messages">;
export type Project = Tables<"crm_projects">;
export type Deliverable = Tables<"crm_project_deliverables">;
export type Quote = Tables<"crm_quotes">;
export type Invoice = Tables<"crm_invoices">;
export type Payment = Tables<"crm_payments">;

export type CrmData = {
  leads: Lead[];
  companies: Company[];
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  activities: ActivityRow[];
  messages: Message[];
  projects: Project[];
  deliverables: Deliverable[];
  quotes: Quote[];
  invoices: Invoice[];
  payments: Payment[];
};

export const TABLES = {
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
} as const satisfies Record<string, keyof CrmData>;

export type TableName = keyof typeof TABLES;

/** Delivery hours are costed at this rate, whoever does the work (see the operating manual). */
export const HOURLY_COST = 600;

/** Stages from the sales manual. Older records may hold "Proposal" or "Won", which stay valid. */
export const STAGES = [
  { name: "New", weight: 0 },
  { name: "Contacted", weight: 0.02 },
  { name: "Engaged", weight: 0.05 },
  { name: "Qualified", weight: 0.1 },
  { name: "Discovery", weight: 0.2 },
  { name: "Proposal", weight: 0.33 },
  { name: "Verbal yes", weight: 0.75 },
  { name: "Won", weight: 1 },
  { name: "Lost", weight: 0 },
] as const;
export const STAGE_NAMES = STAGES.map((stage) => stage.name);
export const OPEN_STAGES = STAGE_NAMES.filter((name) => name !== "Won" && name !== "Lost");
export const isClosed = (stage: string | null) => stage === "Won" || stage === "Lost";
export const stageWeight = (stage: string | null) =>
  STAGES.find((item) => item.name === stage)?.weight ?? 0;

export const SOURCES = [
  "Walk-in",
  "Google Maps",
  "Google Search",
  "WhatsApp",
  "Facebook",
  "Instagram",
  "TikTok",
  "LinkedIn",
  "Website",
  "Customer inquiry",
  "Referral",
  "Partner",
  "Directory",
  "Email",
  "Meta Ads",
  "TradeMall Ads",
  "Past quote",
  "Other",
];
export const SEGMENTS = [
  "Laptop shop",
  "Other retail",
  "Real estate",
  "School",
  "Professional firm",
  "Wholesaler",
  "Other",
];
export const SERVICES = [
  "Website",
  "E-commerce",
  "Digital marketing",
  "Social media",
  "SEO",
  "Google Business Profile",
  "Graphic design",
  "Branding",
  "Video",
  "Content",
  "AI integration",
  "Automation",
  "Custom software",
  "POS",
  "Inventory",
  "CRM",
  "Business system",
  "Training",
];
export const PLANS = [
  { name: "Care Lite", price: 3500 },
  { name: "GBP Care", price: 6000 },
  { name: "Care Plus", price: 7500 },
  { name: "Shop Update", price: 7500 },
  { name: "System Support", price: 10000 },
  { name: "Growth", price: 25000 },
  { name: "Custom", price: 0 },
];
export const PLAN_STATUSES = ["None", "Active", "Paused", "Ended"];
export const COMPANY_STATUSES = ["Prospect", "Customer", "Inactive"];
export const PERMISSIONS = ["Not asked", "Agreed", "Do not contact"];
export const ACTIVITY_TYPES = [
  "Call",
  "WhatsApp",
  "Visit",
  "Email",
  "Meeting",
  "Demo",
  "Proposal",
  "Note",
];
export const PRIORITIES = ["High", "Medium", "Low"];
export const PROJECT_STAGES = [
  "Not Started",
  "Onboarding",
  "In Progress",
  "Review",
  "Completed",
  "On Hold",
];
export const QUOTE_STATUSES = ["Draft", "Sent", "Accepted", "Declined"];
export const INVOICE_STATUSES = ["Draft", "Sent", "Part Paid", "Paid", "Cancelled"];
export const INVOICE_KINDS = ["Project", "Monthly plan", "Pass-through"];
export const PAYMENT_METHODS = ["M-Pesa", "Bank", "Cash", "Card", "Cheque", "Other"];
export const CHANNELS = ["WhatsApp", "Email", "SMS", "Call"];

const pad = (value: number) => String(value).padStart(2, "0");
/** Today's date in the user's own time zone, as YYYY-MM-DD. */
export function today(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export const monthOf = (date: string | null | undefined) => (date ? date.slice(0, 7) : "");
export function addMonths(month: string, count: number) {
  const [year, m] = month.split("-").map(Number);
  const date = new Date(year!, m! - 1 + count, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

const moneyFormat = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });
export const money = (value: number | null | undefined) => `KSh ${moneyFormat.format(value ?? 0)}`;
export const num = (value: number | null | undefined) => Number(value ?? 0);

export function formatDate(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
export function formatDateTime(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
export const monthLabel = (month: string) =>
  new Date(`${month}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

const SCORE_FIELDS = [
  "score_need",
  "score_budget",
  "score_authority",
  "score_timeline",
  "score_intent",
] as const;
export const SCORE_PARTS = [
  { key: "score_need", label: "Need", max: 25 },
  { key: "score_budget", label: "Budget", max: 20 },
  { key: "score_authority", label: "Authority", max: 20 },
  { key: "score_timeline", label: "Timeline", max: 15 },
  { key: "score_intent", label: "Buying intent", max: 20 },
] as const;

export function leadScore(lead: Lead) {
  if (SCORE_FIELDS.every((key) => lead[key] === null)) return null;
  return SCORE_FIELDS.reduce((sum, key) => sum + num(lead[key]), 0);
}
export function scoreGrade(score: number | null) {
  if (score === null) return "";
  if (score >= 70) return "Hot";
  if (score >= 60) return "Qualified";
  if (score >= 40) return "Nurture";
  return "Park";
}

export type FollowUpState = "Overdue" | "No date" | "Today" | "Upcoming";
/** Open leads that may be contacted always need a dated next step. */
export function followUpState(lead: Lead): FollowUpState | null {
  if (isClosed(lead.status) || lead.permission === "Do not contact") return null;
  if (!lead.next_follow_up) return "No date";
  const now = today();
  if (lead.next_follow_up < now) return "Overdue";
  if (lead.next_follow_up === now) return "Today";
  return "Upcoming";
}

export const invoiceBalance = (invoice: Invoice) =>
  Math.max(num(invoice.amount) - num(invoice.paid) - num(invoice.tax_withheld), 0);
/** Overdue is worked out from the due date, so it never goes stale. */
export function invoiceState(invoice: Invoice) {
  const status = invoice.status ?? "Draft";
  if (["Paid", "Cancelled", "Draft"].includes(status)) return status;
  if (invoiceBalance(invoice) > 0 && invoice.due_date && invoice.due_date < today())
    return "Overdue";
  return status === "Overdue" ? "Sent" : status;
}
export const countsAsRevenue = (invoice: Invoice) =>
  invoice.kind !== "Pass-through" && invoice.status !== "Cancelled" && invoice.status !== "Draft";

const HEALTH_FIELDS = [
  "health_payment",
  "health_contact",
  "health_usage",
  "health_results",
  "health_satisfaction",
] as const;
export const HEALTH_PARTS = [
  { key: "health_payment", label: "Payment" },
  { key: "health_contact", label: "Contact" },
  { key: "health_usage", label: "Use" },
  { key: "health_results", label: "Results" },
  { key: "health_satisfaction", label: "Satisfaction" },
] as const;
export function healthScore(company: Company) {
  if (HEALTH_FIELDS.some((key) => company[key] === null)) return null;
  return HEALTH_FIELDS.reduce((sum, key) => sum + num(company[key]), 0);
}
export function healthLabel(score: number | null) {
  if (score === null) return "";
  if (score >= 8) return "Green";
  if (score >= 5) return "Amber";
  return "Red";
}
export const isCustomer = (company: Company) =>
  company.status === "Customer" || company.status === "Active";
export const activePlanPrice = (company: Company) =>
  company.plan_status === "Active" ? num(company.plan_price) : 0;

export function projectCost(project: Project) {
  const hours = project.actual_hours ?? project.estimated_hours ?? 0;
  return num(hours) * HOURLY_COST + num(project.outside_cost);
}
export function projectMargin(project: Project) {
  const price = num(project.price);
  return price > 0 ? (price - projectCost(project)) / price : null;
}
export function projectLate(project: Project) {
  if (!project.due_date) return false;
  if (project.handed_over_on) return project.handed_over_on > project.due_date;
  return project.status !== "Completed" && project.due_date < today();
}

/** Next number in a series such as INV-2027-004, from the numbers already used. */
export function nextNumber(prefix: string, used: (string | null)[]) {
  const year = today().slice(0, 4);
  const start = `${prefix}-${year}-`;
  const highest = used
    .filter((value): value is string => !!value && value.startsWith(start))
    .map((value) => Number(value.slice(start.length)) || 0)
    .reduce((max, value) => Math.max(max, value), 0);
  return `${start}${String(highest + 1).padStart(3, "0")}`;
}

export const percent = (value: number | null) =>
  value === null || !Number.isFinite(value) ? "" : `${Math.round(value * 100)}%`;

export function downloadCsv(name: string, header: string[], rows: (string | number | null)[][]) {
  const cell = (value: string | number | null) => {
    const text = value === null ? "" : String(value);
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  const csv = [header, ...rows].map((row) => row.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}-${today()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
