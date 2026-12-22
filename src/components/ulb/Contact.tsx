import { motion } from "framer-motion";
import type { FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { EMAIL, FACEBOOK_URL, mailtoUrl, PHONE, TIKTOK_URL, WHATSAPP_URL, whatsappUrl } from "../../lib/contact";
import { Mail, Phone, MessageCircle, Send, Facebook, Music2 } from "lucide-react";

/** Opens WhatsApp or the visitor's mail app with everything they typed. */
function send(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const get = (name: string) => String(data.get(name) ?? "").trim();
  const message = [
    "Hello ULB Agence, I'd like to start a project.",
    "",
    `Name: ${get("name")}`,
    `Email: ${get("email")}`,
    ...(get("type") ? [`Project type: ${get("type")}`] : []),
    "",
    get("message"),
  ].join("\n");
  const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
  if (button?.value === "email") window.location.href = mailtoUrl(`New project: ${get("name")}`, message);
  else window.open(whatsappUrl(message), "_blank", "noopener");
}

export function Contact() {
  const { state } = useLocation();
  const projectType = (state as { projectType?: string } | null)?.projectType ?? "";
  return (
    <section id="contact" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid lg:grid-cols-2 gap-10 items-stretch">
          {/* left info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative glass-strong rounded-3xl p-8 sm:p-10 overflow-hidden"
          >
            <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-primary/25 blur-[80px]" />
            <p className="text-xs uppercase tracking-[0.25em] text-primary">Get in touch</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl font-bold leading-tight">
              Let's build your <span className="text-gradient">next move.</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Tell us about your project. We reply within 24 hours.
            </p>

            <div className="mt-8 space-y-3">
              <a href={`tel:${PHONE}`} className="flex items-center gap-3 glass rounded-xl p-4 hover:bg-white/5 transition">
                <div className="h-10 w-10 rounded-lg bg-primary/15 text-primary grid place-items-center"><Phone size={18} /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Call</p>
                  <p className="text-sm font-medium">+237 678 994 026</p>
                </div>
              </a>
              <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 glass rounded-xl p-4 hover:bg-white/5 transition">
                <div className="h-10 w-10 rounded-lg bg-primary/15 text-primary grid place-items-center"><Mail size={18} /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium">{EMAIL}</p>
                </div>
              </a>
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer"
                 className="flex items-center gap-3 rounded-xl p-4 bg-primary text-primary-foreground glow-orange-sm hover:scale-[1.01] transition">
                <div className="h-10 w-10 rounded-lg bg-primary-foreground/10 grid place-items-center"><MessageCircle size={18} /></div>
                <div>
                  <p className="text-xs opacity-80">Chat instantly</p>
                  <p className="text-sm font-semibold">WhatsApp us now</p>
                </div>
              </a>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <a aria-label="Facebook" href={FACEBOOK_URL} target="_blank" rel="noreferrer" className="h-10 w-10 grid place-items-center rounded-full glass hover:text-primary transition"><Facebook size={16} /></a>
              <a aria-label="TikTok" href={TIKTOK_URL} target="_blank" rel="noreferrer" className="h-10 w-10 grid place-items-center rounded-full glass hover:text-primary transition"><Music2 size={16} /></a>
              <a aria-label="WhatsApp" href={WHATSAPP_URL} className="h-10 w-10 grid place-items-center rounded-full glass hover:text-primary transition"><MessageCircle size={16} /></a>
            </div>
          </motion.div>

          {/* form */}
          <motion.form
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            onSubmit={send}
            className="glass rounded-3xl p-8 sm:p-10 space-y-5"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted-foreground">Full name</label>
                <input required name="name" aria-label="Full name" autoComplete="name" className="mt-1.5 w-full h-11 rounded-xl bg-input/40 border border-border px-4 text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition" placeholder="Your name" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Email</label>
                <input required type="email" name="email" aria-label="Email" autoComplete="email" className="mt-1.5 w-full h-11 rounded-xl bg-input/40 border border-border px-4 text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition" placeholder="you@brand.com" />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Project type</label>
              <input key={projectType} defaultValue={projectType} name="type" aria-label="Project type" className="mt-1.5 w-full h-11 rounded-xl bg-input/40 border border-border px-4 text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition" placeholder="Branding, Website, App, AI…" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Tell us about your project</label>
              <textarea required name="message" aria-label="Tell us about your project" rows={5} className="mt-1.5 w-full rounded-xl bg-input/40 border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition resize-none" placeholder="What are you building?" />
            </div>
            <button type="submit" className="group w-full inline-flex items-center justify-center gap-2 h-12 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground glow-orange-sm hover:scale-[1.01] transition">
              Send on WhatsApp <Send size={15} className="group-hover:translate-x-0.5 transition" />
            </button>
            <button type="submit" value="email" className="w-full text-sm text-muted-foreground hover:text-foreground transition">
              Or send by email
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
