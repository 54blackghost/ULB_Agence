import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchProducts, useContent } from "../../lib/content";
import { toCard } from "../../lib/product-card";
import { ProductCard, type ProductCardData } from "./ProductCard";
import m1 from "/src/assets/m1.jpg";
import m2 from "/src/assets/m2.jpg";
import m3 from "/src/assets/m3.jpg";
import m4 from "/src/assets/m4.jpg";
import m5 from "/src/assets/m5.jpg";
import m6 from "/src/assets/m6.jpg";

/** Shown until featured products are published from /admin. */
const samples: ProductCardData[] = [
  { cover: m1, tag: "Graphic Design", name: "Afro-Modern Poster Pack", description: "30+ editable poster templates with bold African typography.", price: "$29", url: null },
  { cover: m2, tag: "Website Templates", name: "Startup Landing Kit", description: "5 production-ready React + Tailwind templates.", price: "$79", url: null },
  { cover: m3, tag: "Video Editing", name: "Cinematic Reel Service", description: "60-sec brand reel — color graded & delivered in 5 days.", price: "$149", url: null },
  { cover: m4, tag: "Branding Kits", name: "Founder Brand Identity", description: "Logo system, palette, type and 20-page brand book.", price: "$249", url: null },
  { cover: m5, tag: "Social Media", name: "30-Day Content Pack", description: "Instagram + TikTok templates for a full month of posts.", price: "$49", url: null },
  { cover: m6, tag: "AI Tools", name: "AI Brand Co-Pilot", description: "Custom GPT trained on your brand voice & assets.", price: "$199", url: null },
];

export function Marketplace() {
  const { status, items } = useContent(fetchProducts);
  const featured = items.filter((p) => p.featured).slice(0, 6);
  const cards = status === "loading" ? [] : featured.length ? featured.map(toCard) : samples;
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

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((it, i) => (
            <motion.div
              key={it.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
            >
              <ProductCard product={it} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
