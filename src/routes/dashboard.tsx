import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Target,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getCrmRole, getCurrentUser, signOut } from "../lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { CrmProvider, useCrm } from "@/lib/crm/data";
import { followUpState, invoiceState, today, type TableName } from "@/lib/crm/model";
import { RecordPanel } from "@/components/crm/panels";
import { Btn } from "@/components/crm/ui";
import {
  ActivityView,
  ClientsView,
  ContactsView,
  DealsView,
  InquiriesView,
  InvoicesView,
  LeadsView,
  MessagesView,
  PaymentsView,
  PipelineView,
  ProjectsView,
  QuotesView,
  ReportsView,
  SearchView,
  TasksView,
  TodayView,
  type ViewId,
} from "@/components/crm/views";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Workspace | Mackdish Solutions" },
      { name: "description", content: "Private Mackdish sales, clients and projects workspace." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Workspace | Mackdish Solutions" },
      {
        property: "og:description",
        content: "Private Mackdish sales, clients and projects workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

/** The dashboard is admin-only: anyone else is signed out and sent to the sign-in page. */
function AdminPage() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const verify = async () => {
      try {
        const user = await getCurrentUser();
        if (!user) return void navigate({ to: "/login", replace: true });
        if ((await getCrmRole(user.id)) !== "admin") {
          await signOut();
          return void navigate({ to: "/login", replace: true });
        }
        if (!cancelled) setUserId(user.id);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Unable to verify admin access.");
      } finally {
        if (!cancelled) setChecking(false);
      }
    };
    void verify();
    const listener = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) void navigate({ to: "/login", replace: true });
    });
    return () => {
      cancelled = true;
      listener.data.subscription.unsubscribe();
    };
  }, [navigate]);

  if (checking)
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        Verifying admin access…
      </div>
    );
  if (!userId)
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-center text-slate-300">
        <div>
          <p className="text-lg font-semibold text-white">Admin access is unavailable</p>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            {error || "Your account is not authorized to use this workspace."}
          </p>
          <Btn className="mt-6" onClick={() => void navigate({ to: "/login", replace: true })}>
            Go to sign in
          </Btn>
        </div>
      </div>
    );
  return (
    <CrmProvider userId={userId}>
      <Workspace />
    </CrmProvider>
  );
}

type NavItem = { id: ViewId; label: string; icon: LucideIcon };
const NAV: { group: string; items: NavItem[] }[] = [
  { group: "", items: [{ id: "today", label: "Today", icon: LayoutDashboard }] },
  {
    group: "Sales",
    items: [
      { id: "leads", label: "Leads", icon: Users },
      { id: "pipeline", label: "Pipeline", icon: Target },
      { id: "inquiries", label: "Customer inquiries", icon: Megaphone },
      { id: "deals", label: "Deals", icon: CircleDollarSign },
    ],
  },
  {
    group: "Clients",
    items: [
      { id: "clients", label: "Clients", icon: Building2 },
      { id: "contacts", label: "Contacts", icon: Users },
      { id: "messages", label: "Messages", icon: MessageSquare },
    ],
  },
  {
    group: "Delivery",
    items: [
      { id: "projects", label: "Projects", icon: ClipboardList },
      { id: "tasks", label: "Tasks", icon: CheckCircle2 },
    ],
  },
  {
    group: "Money",
    items: [
      { id: "quotes", label: "Quotes", icon: FileText },
      { id: "invoices", label: "Invoices", icon: Inbox },
      { id: "payments", label: "Payments", icon: Wallet },
    ],
  },
  {
    group: "Insight",
    items: [
      { id: "reports", label: "Reports", icon: BarChart3 },
      { id: "activity", label: "Activity", icon: Activity },
      { id: "search", label: "Search", icon: Search },
    ],
  },
];
const LABELS = Object.fromEntries(NAV.flatMap((g) => g.items).map((i) => [i.id, i.label]));
const QUICK: [string, TableName][] = [
  ["Lead", "crm_leads"],
  ["Client", "crm_companies"],
  ["Task", "crm_tasks"],
  ["Quote", "crm_quotes"],
  ["Invoice", "crm_invoices"],
  ["Payment", "crm_payments"],
  ["Activity", "crm_activities"],
];

function Workspace() {
  const crm = useCrm();
  const [view, setView] = useState<ViewId>("today");
  const [menu, setMenu] = useState(false);
  const [quick, setQuick] = useState(false);
  const go = (next: ViewId) => {
    setView(next);
    setMenu(false);
    window.scrollTo({ top: 0 });
  };
  const now = today();
  const counts: Partial<Record<ViewId, number>> = {
    leads: crm.data.leads.filter((l) =>
      ["Overdue", "Today", "No date"].includes(followUpState(l) ?? ""),
    ).length,
    tasks: crm.data.tasks.filter(
      (t) => !t.completed && t.due_date && t.due_date.slice(0, 10) <= now,
    ).length,
    invoices: crm.data.invoices.filter((i) => invoiceState(i) === "Overdue").length,
    messages: crm.data.messages.filter((m) => !m.read).length,
  };

  const screens: Record<ViewId, ReactElement> = {
    today: <TodayView go={go} />,
    inquiries: <InquiriesView />,
    leads: <LeadsView />,
    pipeline: <PipelineView />,
    deals: <DealsView />,
    clients: <ClientsView />,
    contacts: <ContactsView />,
    messages: <MessagesView />,
    projects: <ProjectsView />,
    tasks: <TasksView />,
    quotes: <QuotesView />,
    invoices: <InvoicesView />,
    payments: <PaymentsView />,
    reports: <ReportsView />,
    activity: <ActivityView />,
    search: <SearchView />,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex min-h-screen">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-950 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
            menu ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between p-5">
            <div>
              <p className="text-lg font-bold tracking-tight">Mackdish CRM</p>
              <p className="text-xs text-slate-500">Sales, clients, delivery, money</p>
            </div>
            <button className="lg:hidden" onClick={() => setMenu(false)} aria-label="Close menu">
              <X className="size-5" />
            </button>
          </div>
          <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-4" aria-label="CRM sections">
            {NAV.map((group) => (
              <div key={group.group || "top"}>
                {group.group && (
                  <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-widest text-slate-600">
                    {group.group}
                  </p>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const count = counts[item.id];
                  return (
                    <button
                      key={item.id}
                      onClick={() => go(item.id)}
                      aria-current={view === item.id ? "page" : undefined}
                      className={cn(
                        "flex w-full items-center gap-3 px-3 py-2 text-left text-sm font-medium transition",
                        view === item.id
                          ? "bg-white/10 text-white"
                          : "text-slate-400 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <Icon className="size-4" />
                      <span className="flex-1">{item.label}</span>
                      {!!count && (
                        <span className="min-w-5 bg-red-500/20 px-1.5 text-center text-[11px] font-bold text-red-300">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className="border-t border-slate-800 p-4">
            <button
              onClick={() => void signOut()}
              className="flex w-full items-center gap-2 text-sm text-slate-400 hover:text-white"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </aside>
        {menu && (
          <button
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setMenu(false)}
          />
        )}

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/95 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button className="lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu">
                <Menu className="size-5" />
              </button>
              <p className="text-sm font-semibold">{LABELS[view]}</p>
            </div>
            <div className="flex items-center gap-2">
              <Btn size="sm" variant="ghost" onClick={() => go("search")} aria-label="Search">
                <Search />
                <span className="hidden sm:inline">Search</span>
              </Btn>
              <div className="relative">
                <Btn
                  size="sm"
                  variant="primary"
                  onClick={() => setQuick(!quick)}
                  aria-expanded={quick}
                >
                  <Plus /> New
                </Btn>
                {quick && (
                  <div className="absolute right-0 top-10 z-40 w-44 border border-slate-800 bg-slate-900 py-1 shadow-xl">
                    {QUICK.map(([label, table]) => (
                      <button
                        key={table}
                        onClick={() => {
                          setQuick(false);
                          crm.openCreate(table);
                        }}
                        className="block w-full px-4 py-2 text-left text-sm hover:bg-white/5"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </header>

          {crm.error && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 border-b border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200 sm:px-6 lg:px-8"
            >
              <span>{crm.error}</span>
              <button onClick={() => crm.setError("")} aria-label="Dismiss error">
                <X className="size-4" />
              </button>
            </div>
          )}

          <div className="p-4 sm:p-6 lg:p-8">
            {crm.loading ? (
              <p className="text-sm text-slate-400">Loading the CRM…</p>
            ) : (
              screens[view]
            )}
          </div>
        </main>
      </div>

      <RecordPanel />
      {crm.notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 border border-emerald-500/40 bg-slate-900 px-4 py-2 text-sm text-emerald-200 shadow-xl"
        >
          {crm.notice}
        </div>
      )}
    </div>
  );
}
