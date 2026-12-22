import { Facebook, MessageCircle, Music2 } from "lucide-react";
import { Link } from "react-router-dom";
import { FACEBOOK_URL, TIKTOK_URL, WHATSAPP_URL } from "../../lib/contact";

const columns = [
  {
    title: "Services",
    links: ["Branding", "Web Dev", "Mobile Apps", "Graphic Design", "AI Solutions", "Hosting"].map((label) => ({ label, to: "/#services" })),
  },
  {
    title: "Explore",
    links: [
      { label: "Our work", to: "/work" },
      { label: "Digital products", to: "/products" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/#about" },
      { label: "Contact", to: "/#contact" },
    ],
  },
];

const socials = [
  { label: "Facebook", href: FACEBOOK_URL, icon: Facebook },
  { label: "TikTok", href: TIKTOK_URL, icon: Music2 },
  { label: "WhatsApp", href: WHATSAPP_URL, icon: MessageCircle },
];

export function Footer() {
  return (
    <footer className="relative border-t border-border pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-primary to-primary-glow grid place-items-center font-display font-bold text-primary-foreground">U</div>
              <span className="font-display text-lg font-semibold">ULB <span className="text-primary">Agence</span></span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground max-w-sm">
              Africa's creative tech agency. Helping brands, startups and creators build visibility and influence.
            </p>
            <Link to="/#contact" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90 transition">
              Start a Project
            </Link>
          </div>

          {columns.map((c) => (
            <div key={c.title}>
              <p className="font-display font-semibold text-sm">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-muted-foreground hover:text-foreground transition">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} ULB Agence. Crafted in Africa, built for the world.
            <Link to="/admin" className="ml-3 hover:text-foreground transition">Admin</Link>
          </p>
          <div className="flex items-center gap-3">
            {socials.map((s) => (
              <a key={s.label} aria-label={s.label} href={s.href} target="_blank" rel="noreferrer" className="h-9 w-9 grid place-items-center rounded-full glass hover:text-primary transition">
                <s.icon size={14} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
