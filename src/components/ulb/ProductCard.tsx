import { whatsappUrl } from "../../lib/contact";
import { MediaThumb } from "./MediaThumb";

export interface ProductCardData {
  name: string;
  description: string;
  tag: string;
  price: string;
  cover: string | null;
  /** Client product credit, shown instead of nothing when set. */
  credit?: string;
  url: string | null;
}

export function ProductCard({ product: p }: { product: ProductCardData }) {
  const whatsapp = whatsappUrl(`Hello ULB Agence, I'm interested in "${p.name}".`);
  return (
    <article className="group glass flex h-full flex-col overflow-hidden rounded-2xl transition hover:bg-white/[0.05]">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        {p.cover?.startsWith("/") ? (
          <img src={p.cover} loading="lazy" alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <MediaThumb media={p.cover ? { kind: "image", provider: "url", url: p.cover, thumb_url: null } : undefined} alt={p.name} />
        )}
        {p.tag && <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-xs">{p.tag}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold">{p.name}</h3>
        {p.credit && <p className="text-sm text-primary">{p.credit}</p>}
        <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{p.description}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="font-display text-xl font-bold text-primary">{p.price}</span>
          <a href={p.url ?? whatsapp} target="_blank" rel="noreferrer" className="inline-flex h-9 shrink-0 items-center rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground transition hover:opacity-90">
            {p.url ? "View product" : "Order on WhatsApp"}
          </a>
        </div>
      </div>
    </article>
  );
}
