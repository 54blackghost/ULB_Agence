import type { SupabaseClient } from "@supabase/supabase-js";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ErrorText, Field, inputClass, primaryButton, quietButton } from "../components/admin/fields";
import { ProductForm } from "../components/admin/ProductForm";
import { ProjectForm } from "../components/admin/ProjectForm";
import { MediaThumb } from "../components/ulb/MediaThumb";
import { fetchProducts, fetchProjects, type Product, type Project } from "../lib/content";
import { errorMessage } from "../lib/errors";
import type { MediaSource } from "../lib/media";
import { supabase } from "../lib/supabase";

type Tab = "projects" | "products";

function Login({ client }: { client: SupabaseClient }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const { error } = await client.auth.signInWithPassword({
      email: String(data.get("email")),
      password: String(data.get("password")),
    });
    if (error) setError(error.code === "invalid_credentials" ? "Email ou mot de passe incorrect." : error.message);
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-24 max-w-sm space-y-4">
      <h1 className="font-display text-3xl font-bold">Espace admin</h1>
      <Field label="Email"><input name="email" type="email" required autoComplete="email" className={inputClass} /></Field>
      <Field label="Mot de passe"><input name="password" type="password" required autoComplete="current-password" className={inputClass} /></Field>
      <ErrorText>{error}</ErrorText>
      <button disabled={busy} className={primaryButton}>{busy ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}

function Row({ title, detail, media, published, onEdit, onDelete }: {
  title: string;
  detail: string;
  media?: MediaSource;
  published: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex items-center gap-4 rounded-2xl bg-surface p-3">
      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg"><MediaThumb media={media} alt="" width={200} /></div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        <p className="truncate text-sm text-muted-foreground">{published ? detail : `Brouillon · ${detail}`}</p>
      </div>
      <button type="button" aria-label={`Modifier ${title}`} onClick={onEdit} className="p-2 hover:text-primary"><Pencil size={18} /></button>
      <button type="button" aria-label={`Supprimer ${title}`} onClick={onDelete} className="p-2 text-red-400"><Trash2 size={18} /></button>
    </li>
  );
}

function Manager({ client }: { client: SupabaseClient }) {
  const [tab, setTab] = useState<Tab>("projects");
  const [projects, setProjects] = useState<Project[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  /** null = list, "new" = creation, otherwise the id being edited */
  const [editing, setEditing] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const [p, q] = await Promise.all([fetchProjects(), fetchProducts()]);
      setProjects(p);
      setProducts(q);
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is only set after the requests resolve
    void reload();
  }, [reload]);

  async function remove(table: Tab, id: string, name: string) {
    if (!window.confirm(`Supprimer « ${name} » du site ? Les fichiers restent sur votre Drive.`)) return;
    const { error } = await client.from(table).delete().eq("id", id);
    if (error) setError(error.message);
    else await reload();
  }

  const close = () => setEditing(null);
  const saved = () => {
    close();
    void reload();
  };

  if (editing && tab === "projects") {
    return (
      <ProjectForm
        project={projects.find((p) => p.id === editing) ?? null}
        categories={[...new Set(projects.map((p) => p.category).filter(Boolean))]}
        onSaved={saved}
        onCancel={close}
      />
    );
  }
  if (editing) return <ProductForm product={products.find((p) => p.id === editing) ?? null} onSaved={saved} onCancel={close} />;

  const count = tab === "projects" ? projects.length : products.length;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {(["projects", "products"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={tab === t ? primaryButton : quietButton}>
              {t === "projects" ? "Réalisations" : "Produits"}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setEditing("new")} className={primaryButton}><Plus size={16} /> Ajouter</button>
      </div>
      <div className="mt-4"><ErrorText>{error}</ErrorText></div>
      {loading ? (
        <p role="status" className="mt-6 text-muted-foreground">Chargement…</p>
      ) : count === 0 && !error ? (
        <p className="mt-6 text-muted-foreground">Rien ici pour le moment. Cliquez sur « Ajouter » pour commencer.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {tab === "projects"
            ? projects.map((p) => (
                <Row
                  key={p.id}
                  title={p.title}
                  detail={[p.category, `${p.project_media.length} média(s)`].filter(Boolean).join(" · ")}
                  media={p.project_media[0]}
                  published={p.published}
                  onEdit={() => setEditing(p.id)}
                  onDelete={() => remove("projects", p.id, p.title)}
                />
              ))
            : products.map((p) => (
                <Row
                  key={p.id}
                  title={p.name}
                  detail={[p.owner === "ulb" ? "ULB Agence" : p.client_name, p.price].filter(Boolean).join(" · ")}
                  media={p.cover_url ? { kind: "image", provider: "url", url: p.cover_url, thumb_url: null } : undefined}
                  published={p.published}
                  onEdit={() => setEditing(p.id)}
                  onDelete={() => remove("products", p.id, p.name)}
                />
              ))}
        </ul>
      )}
    </>
  );
}

type Access = "loading" | "signed-out" | "denied" | "admin" | "error";

function Gate({ client }: { client: SupabaseClient }) {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [check, setCheck] = useState<{ userId: string; access: Access } | null>(null);

  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, [client]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    void client.rpc("is_admin").then(({ data, error }) => {
      if (active) setCheck({ userId, access: error ? "error" : data ? "admin" : "denied" });
    });
    return () => {
      active = false;
    };
  }, [client, userId]);

  const access: Access =
    userId === undefined ? "loading" : userId === null ? "signed-out" : check?.userId === userId ? check.access : "loading";

  if (access === "loading") return <p role="status" className="text-muted-foreground">Chargement…</p>;
  if (access === "signed-out") return <Login client={client} />;
  return (
    <>
      <header className="mb-8 flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold">Contenu du site</h1>
        <div className="flex gap-2">
          <a href="/" className={quietButton}>Voir le site</a>
          <button type="button" onClick={() => client.auth.signOut()} className={quietButton}>Déconnexion</button>
        </div>
      </header>
      {access === "admin" ? (
        <Manager client={client} />
      ) : (
        <ErrorText>
          {access === "denied"
            ? "Ce compte n'est pas administrateur. Ajoutez-le à la table admins dans Supabase."
            : "Impossible de vérifier vos droits. Vérifiez que le script SQL a été exécuté, puis rechargez la page."}
        </ErrorText>
      )}
    </>
  );
}

export default function Admin() {
  return (
    <main className="dark mx-auto min-h-screen max-w-4xl px-6 py-10 text-foreground">
      {supabase ? <Gate client={supabase} /> : <p>Supabase n'est pas configuré. Suivez le guide supabase/README.md.</p>}
    </main>
  );
}
