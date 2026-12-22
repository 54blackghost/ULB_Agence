import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchProjects, useContent } from "../../lib/content";
import { ContentState } from "./ContentState";
import { MediaThumb } from "./MediaThumb";
const spans = ["lg:col-span-2 lg:row-span-2", "", "", "lg:col-span-2", "", ""];

export function Portfolio() {
  const { status, items } = useContent(fetchProjects);
  // Featured projects first; without any, the latest published ones.
  const featured = items.filter((p) => p.featured);
  const tiles = (featured.length ? featured : items).slice(0, 6);
  return (
    <section id="portfolio" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-primary mb-4">Selected Work</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight">
            Brands & products we've <span className="text-gradient">shipped.</span>
          </h2>
        </motion.div>

        {tiles.length === 0 ? (
          <ContentState status={status} empty="Our projects are being added. Come back soon." />
        ) : (
        <div className="mt-12 grid auto-rows-[220px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[180px] gap-4">
          {tiles.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-surface ${spans[i]}`}
            >
              <Link to={`/work?project=${p.id}`} className="absolute inset-0">
                <MediaThumb media={p.project_media[0]} alt={p.title} />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent opacity-90 group-hover:opacity-95 transition" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[10px] uppercase tracking-wider text-primary">{p.category}</p>
                  <h3 className="font-display text-lg font-semibold">{p.title}</h3>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        )}
        <Link to="/work" className="mt-8 inline-flex items-center gap-2 text-sm text-primary hover:underline">
          View all work <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
