import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchProducts, useContent } from "../../lib/content";
import { toCard } from "../../lib/product-card";
import { ContentState } from "./ContentState";
import { ProductCard } from "./ProductCard";
export function Marketplace() {
  const { status, items } = useContent(fetchProducts);
  // Featured products first; without any, the latest published ones.
  const featured = items.filter((p) => p.featured);
  const cards = (featured.length ? featured : items).slice(0, 6).map(toCard);
  return (
    <section id="marketplace" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <p className="text-xs uppercase tracking-[0.25em] text-primary mb-4">Marketplace</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight">
              Ready-to-ship <span className="text-gradient">creative products.</span>
            </h2>
            <p className="mt-5 text-muted-foreground text-lg">
              Skip the wait. Buy battle-tested templates, services and kits — and launch this week.
            </p>
          </motion.div>
          <Link to="/products" className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
            <ShoppingBag size={16} /> View full store
          </Link>
        </div>

        {cards.length === 0 ? (
          <ContentState status={status} empty="Our products are being added. Come back soon." />
        ) : (
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((it, i) => (
              <motion.div
                key={`${i}-${it.name}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              >
                <ProductCard product={it} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
