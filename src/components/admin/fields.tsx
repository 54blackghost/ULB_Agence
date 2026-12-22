import type { ReactNode } from "react";

export const inputClass =
  "mt-1.5 w-full rounded-xl border border-border bg-input/40 px-4 py-2.5 text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20";
export const primaryButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50";
export const quietButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border px-4 text-sm transition hover:bg-white/5 disabled:opacity-50";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      {label}
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-primary" />
      {label}
    </label>
  );
}

export function ErrorText({ children }: { children: string | null }) {
  return children ? <p role="alert" className="text-sm text-red-400">{children}</p> : null;
}
