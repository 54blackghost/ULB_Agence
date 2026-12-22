import { WHATSAPP_URL } from "../../lib/contact";

/** Loading, error and empty states shared by the Work and Products pages. */
export function ContentState({ status, empty }: { status: "loading" | "ready" | "error"; empty: string }) {
  if (status === "loading") {
    return (
      <div role="status" aria-label="Loading" className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-surface" />
        ))}
      </div>
    );
  }
  return (
    <div className="mt-10 rounded-2xl border border-border p-10 text-center text-muted-foreground">
      <p>{status === "error" ? "This content couldn't be loaded. Please refresh the page." : empty}</p>
      <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-primary hover:underline">
        Ask us on WhatsApp
      </a>
    </div>
  );
}
