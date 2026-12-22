import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchProjects, useContent } from "../../lib/content";
import { MediaThumb } from "./MediaThumb";
import p1 from "/src/assets/port-1.jpg";
import p2 from "/src/assets/port-2.jpg";
import p3 from "/src/assets/port-3.jpg";
import p4 from "/src/assets/port-4.jpg";
import p5 from "/src/assets/port-5.jpg";
import p6 from "/src/assets/port-6.jpg";

/** Shown until featured projects are published from /admin. */
const samples = [
  { img: p2, title: "Sahara Analytics", tag: "SaaS Dashboard" },
  { img: p1, title: "Nova Wallet", tag: "Mobile App" },
  { img: p3, title: "Hichracy Studio", tag: "Brand Identity" },
  { img: p4, title: "Mwangaza Reels", tag: "Video Campaign" },
  { img: p5, title: "Bantu Labs", tag: "Web Platform" },
  { img: p6, title: "Kweli Social", tag: "Content Pack" },
];

const spans = ["lg:col-span-2 lg:row-span-2", "", "", "lg:col-span-2", "", ""];

export function Portfolio() {
  const { status, items } = useContent(fetchProjects);
  const featured = items.filter((p) => p.featured).slice(0, 6);
  const tiles =
    status === "loading"
      ? []
      : featured.length
        ? featured.map((p) => ({
            key: p.id,
            to: `/work?project=${p.id}`,
            title: p.title,
            tag: p.category,
            image: <MediaThumb media={p.project_media[0]} alt={p.title} />,
          }))
        : samples.map((s) => ({
            key: s.title,
            to: "/work",
            title: s.title,
            tag: s.tag,
            image: (
              <img src={s.img} loading="lazy" alt={s.title} className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition duration-700" />
            ),
          }));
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

        <div className="mt-12 grid auto-rows-[220px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[180px] gap-4">
          {tiles.map((it, i) => (
            <motion.div
              key={it.key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-surface ${spans[i]}`}
            >
              <Link to={it.to} className="absolute inset-0">
              {it.image}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent opacity-90 group-hover:opacity-95 transition" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[10px] uppercase tracking-wider text-primary">{it.tag}</p>
                <h3 className="font-display text-lg font-semibold">{it.title}</h3>
              </div>
            </Link>
            </motion.div>
          ))}
        </div>
        <Link to="/work" className="mt-8 inline-flex items-center gap-2 text-sm text-primary hover:underline">
          View all work <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
