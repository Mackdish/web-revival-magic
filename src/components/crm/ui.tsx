import { useEffect, useState } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Download, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHead({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight">{title}</h2>
        {description && <p className="mt-2 max-w-2xl text-sm text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  detail,
  action,
  children,
  className,
}: {
  title?: string;
  detail?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border border-slate-800 bg-slate-900", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
          <div>
            <h3 className="font-semibold">{title}</h3>
            {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const TONES = {
  neutral: "border-slate-700 text-slate-300",
  good: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  warn: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  bad: "border-red-500/40 bg-red-500/10 text-red-300",
  info: "border-primary/40 bg-primary/10 text-primary",
};
export type Tone = keyof typeof TONES;

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap border px-2 py-0.5 text-[11px] font-semibold",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

export function toneFor(value: string | null | undefined): Tone {
  switch (value) {
    case "Overdue":
    case "No date":
    case "Red":
    case "Lost":
    case "Declined":
    case "Late":
    case "High":
    case "Do not contact":
      return "bad";
    case "Today":
    case "Amber":
    case "Part Paid":
    case "Verbal yes":
    case "Proposal":
    case "On Hold":
    case "Paused":
    case "Medium":
      return "warn";
    case "Won":
    case "Paid":
    case "Accepted":
    case "Green":
    case "Completed":
    case "Active":
    case "Customer":
    case "Hot":
    case "Qualified":
    case "Done":
      return "good";
    case "Sent":
    case "In Progress":
    case "Discovery":
    case "Engaged":
    case "Contacted":
      return "info";
    default:
      return "neutral";
  }
}

export function Pill({ value }: { value: string | null | undefined }) {
  return value ? <Badge tone={toneFor(value)}>{value}</Badge> : null;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};
export function Btn({ variant = "secondary", size = "md", className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm",
        variant === "primary" && "bg-primary text-primary-foreground hover:opacity-90",
        variant === "secondary" && "border border-slate-700 text-slate-200 hover:bg-white/5",
        variant === "ghost" && "text-slate-300 hover:bg-white/5 hover:text-white",
        variant === "danger" && "border border-red-500/50 text-red-300 hover:bg-red-500/10",
        className,
      )}
    />
  );
}

/** Asks for a second click before doing something that cannot be undone. */
export function ConfirmBtn({
  label,
  confirm,
  onConfirm,
  size = "md",
}: {
  label: string;
  confirm: string;
  onConfirm: () => void;
  size?: "sm" | "md";
}) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const timer = window.setTimeout(() => setAsking(false), 4000);
    return () => window.clearTimeout(timer);
  }, [asking]);
  return asking ? (
    <Btn variant="danger" size={size} onClick={onConfirm}>
      {confirm}
    </Btn>
  ) : (
    <Btn variant="ghost" size={size} className="text-red-300" onClick={() => setAsking(true)}>
      {label}
    </Btn>
  );
}

export const inputClass =
  "w-full border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-primary";

export function Label({
  text,
  hint,
  children,
  className,
}: {
  text: string;
  hint?: string | undefined;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("grid gap-1.5 text-xs font-semibold text-slate-300", className)}>
      <span>
        {text}
        {hint && <span className="ml-1 font-normal text-slate-500">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function Choice({
  value,
  options,
  onChange,
  blank,
  className,
  label,
}: {
  value: string;
  options: readonly string[] | { id: string; label: string }[];
  onChange: (value: string) => void;
  blank?: string;
  className?: string;
  label?: string;
}) {
  const list = options.map((option) =>
    typeof option === "string" ? { id: option, label: option } : option,
  );
  // A value saved before an option list changed stays selectable.
  if (value && !list.some((option) => option.id === value))
    list.unshift({ id: value, label: value });
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(inputClass, className)}
    >
      {blank !== undefined && <option value="">{blank}</option>}
      {list.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Drawer({
  title,
  subtitle,
  badges,
  onClose,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  badges?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button aria-label="Close panel" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-slate-950 shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-800 p-5 sm:p-6">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold">{title}</h2>
            {subtitle && <div className="mt-1 text-sm text-slate-400">{subtitle}</div>}
            {badges && <div className="mt-3 flex flex-wrap gap-2">{badges}</div>}
          </div>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-white">
            <X className="size-5" />
          </button>
        </header>
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">{children}</div>
      </aside>
    </div>
  );
}

export type Column<T> = {
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
  align?: "right";
};
export function Table<T extends { id: string }>({
  columns,
  rows,
  onRow,
  empty,
}: {
  columns: Column<T>[];
  rows: T[];
  onRow?: (row: T) => void;
  empty: string;
}) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <div className="overflow-x-auto border border-slate-800 bg-slate-900">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-slate-800 text-xs text-slate-500">
          <tr>
            {columns.map((column) => (
              <th
                key={column.label}
                className={cn(
                  "px-4 py-3 font-semibold",
                  column.align === "right" && "text-right",
                  column.className,
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={onRow ? () => onRow(row) : undefined}
              className={cn(onRow && "cursor-pointer hover:bg-white/[0.03]")}
            >
              {columns.map((column) => (
                <td
                  key={column.label}
                  className={cn(
                    "px-4 py-3 align-top",
                    column.align === "right" && "text-right tabular-nums",
                    column.className,
                  )}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="border border-dashed border-slate-800 p-6 text-center text-sm text-slate-500">
      {children}
    </p>
  );
}

export function Stat({
  label,
  value,
  detail,
  tone,
  onClick,
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode | undefined;
  tone?: Tone | undefined;
  onClick?: () => void;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={cn(
        "border border-slate-800 bg-slate-900 p-5 text-left",
        onClick && "transition hover:border-slate-600",
      )}
    >
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p
        className={cn(
          "mt-3 text-2xl font-bold tabular-nums",
          tone === "bad" && "text-red-300",
          tone === "warn" && "text-amber-300",
          tone === "good" && "text-emerald-300",
        )}
      >
        {value}
      </p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </Tag>
  );
}

export function Filters({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

export function Tabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string; count?: number }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 border border-slate-800 bg-slate-900 p-1">
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            "px-3 py-1.5 text-xs font-semibold",
            value === option.id ? "bg-white/10 text-white" : "text-slate-400 hover:text-white",
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span className="ml-1.5 text-slate-500">{option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className={cn(inputClass, "w-full sm:w-64")}
    />
  );
}

export function ExportBtn({ onClick }: { onClick: () => void }) {
  return (
    <Btn onClick={onClick}>
      <Download /> Export CSV
    </Btn>
  );
}

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <div className="mt-1 text-sm">
        {children || <span className="text-slate-600">Not set</span>}
      </div>
    </div>
  );
}

export const matches = (term: string, ...values: unknown[]) => {
  const text = term.trim().toLowerCase();
  return (
    !text ||
    values.some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(text),
    )
  );
};
