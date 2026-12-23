import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { Project, ProjectMedia } from "../../lib/content";
import { errorMessage } from "../../lib/errors";
import { detectProvider, linkProblem, type MediaKind } from "../../lib/media";
import { supabase } from "../../lib/supabase";
import { MediaThumb } from "../ulb/MediaThumb";
import { DriveUpload } from "./DriveUpload";
import { ImageUpload } from "./ImageUpload";
import { Check, ErrorText, Field, inputClass, primaryButton, quietButton } from "./fields";

const emptyProject = (): Project => ({
  id: crypto.randomUUID(),
  title: "",
  description: "",
  category: "",
  client_name: "",
  project_url: null,
  featured: false,
  published: true,
  position: 0,
  project_media: [],
});

interface Props {
  project: Project | null;
  categories: string[];
  onSaved: () => void;
  onCancel: () => void;
}

export function ProjectForm({ project, categories, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<Project>(() => project ?? emptyProject());
  const [link, setLink] = useState("");
  const [kind, setKind] = useState<MediaKind>("image");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (patch: Partial<Project>) => setForm((f) => ({ ...f, ...patch }));
  const setMedia = (update: (m: ProjectMedia[]) => ProjectMedia[]) =>
    setForm((f) => ({ ...f, project_media: update(f.project_media) }));

  function addMedia(url: string, mediaKind: MediaKind) {
    const provider = detectProvider(url) ?? "url";
    setMedia((m) => [
      ...m,
      {
        id: crypto.randomUUID(),
        url,
        provider,
        kind: provider === "youtube" ? "video" : mediaKind,
        thumb_url: null,
        caption: "",
        position: m.length,
      },
    ]);
  }

  function addLink() {
    const url = link.trim();
    const problem = linkProblem(url);
    setLinkError(problem);
    if (problem) return;
    addMedia(url, kind);
    setLink("");
  }

  const patchMedia = (id: string, patch: Partial<ProjectMedia>) =>
    setMedia((all) => all.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  function move(index: number, by: number) {
    setMedia((all) => {
      const next = [...all];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    if (link.trim()) {
      setLinkError("Cliquez sur « Ajouter » pour ce lien, ou videz le champ.");
      return;
    }
    const badThumb = form.project_media.find((m) => m.thumb_url && linkProblem(m.thumb_url));
    if (badThumb) {
      setError(`Image de couverture : ${linkProblem(badThumb.thumb_url!)}`);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const { project_media, ...fields } = form;
      const saved = await supabase.from("projects").upsert({ ...fields, project_url: fields.project_url?.trim() || null });
      if (saved.error) throw saved.error;
      if (project_media.length) {
        const rows = project_media.map((m, position) => ({
          id: m.id,
          project_id: form.id,
          kind: m.kind,
          provider: m.provider,
          url: m.url,
          thumb_url: m.thumb_url?.trim() || null,
          caption: m.caption,
          position,
        }));
        const { error } = await supabase.from("project_media").upsert(rows);
        if (error) throw error;
      }
      const kept = new Set(project_media.map((m) => m.id));
      const removed = (project?.project_media ?? []).filter((m) => !kept.has(m.id)).map((m) => m.id);
      if (removed.length) {
        const { error } = await supabase.from("project_media").delete().in("id", removed);
        if (error) throw error;
      }
      onSaved();
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <h2 className="font-display text-2xl font-bold">{project ? "Modifier la réalisation" : "Nouvelle réalisation"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Titre">
          <input required value={form.title} onChange={(e) => set({ title: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Client">
          <input value={form.client_name} onChange={(e) => set({ client_name: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Catégorie" hint="Exemple : Branding, Web, Video. Elle devient un filtre sur le site.">
          <input list="project-categories" value={form.category} onChange={(e) => set({ category: e.target.value })} className={inputClass} />
          <datalist id="project-categories">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
        </Field>
        <Field label="Lien du projet (facultatif)">
          <input type="url" pattern="https?://.*" placeholder="https://" value={form.project_url ?? ""} onChange={(e) => set({ project_url: e.target.value })} className={inputClass} />
        </Field>
      </div>
      <Field label="Description">
        <textarea rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} className={inputClass} />
      </Field>

      <fieldset className="space-y-4 rounded-2xl border border-border p-4 sm:p-6">
        <legend className="px-2 font-display font-semibold">Photos et vidéos</legend>
        <ImageUpload multiple label="Choisir des images sur l'ordinateur" onBusyChange={setUploading} onUploaded={(url) => addMedia(url, "image")} />
        <DriveUpload
          accept="image/*,video/*"
          multiple
          onBusyChange={setUploading}
          onUploaded={(url, file) => addMedia(url, file.type.startsWith("video/") ? "video" : "image")}
        />
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-60 flex-1">
            <Field label="Coller un lien Drive, TeraBox ou YouTube">
              <input
                value={link}
                placeholder="https://drive.google.com/file/d/…"
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addLink();
                  }
                }}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Type">
            <select value={kind} onChange={(e) => setKind(e.target.value as MediaKind)} className={`${inputClass} bg-surface`}>
              <option value="image">Photo</option>
              <option value="video">Vidéo</option>
            </select>
          </Field>
          <button type="button" onClick={addLink} className={quietButton}>Ajouter</button>
        </div>
        <ErrorText>{linkError}</ErrorText>
        <p className="text-xs text-muted-foreground">
          Les vidéos se mettent par lien (Drive, YouTube ou TeraBox). Un lien Drive collé doit être partagé avec « Tous les utilisateurs disposant du lien ». Le premier média sert de couverture.
        </p>

        <ul className="space-y-3">
          {form.project_media.map((m, i) => (
            <li key={m.id} className="flex flex-wrap items-start gap-4 rounded-xl bg-surface p-3">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg">
                <MediaThumb media={m} alt="" width={300} />
              </div>
              <div className="min-w-48 flex-1 space-y-2">
                <input aria-label="Légende" placeholder="Légende (facultatif)" value={m.caption} onChange={(e) => patchMedia(m.id, { caption: e.target.value })} className={inputClass} />
                {(m.provider === "terabox" || (m.kind === "video" && m.provider === "url")) && (
                  <input
                    aria-label="Lien de l'image de couverture"
                    placeholder="Lien Drive d'une image de couverture (conseillé)"
                    value={m.thumb_url ?? ""}
                    onChange={(e) => patchMedia(m.id, { thumb_url: e.target.value || null })}
                    className={inputClass}
                  />
                )}
                {(m.provider === "terabox" || (m.kind === "video" && m.provider === "url")) && (
                  <ImageUpload
                    label={m.thumb_url ? "Remplacer la couverture" : "Choisir une image de couverture"}
                    onBusyChange={setUploading}
                    onUploaded={(url) => patchMedia(m.id, { thumb_url: url })}
                  />
                )}
              </div>
              <div className="flex gap-1">
                <button type="button" aria-label="Monter" disabled={i === 0} onClick={() => move(i, -1)} className="p-2 disabled:opacity-30"><ArrowUp size={16} /></button>
                <button type="button" aria-label="Descendre" disabled={i === form.project_media.length - 1} onClick={() => move(i, 1)} className="p-2 disabled:opacity-30"><ArrowDown size={16} /></button>
                <button type="button" aria-label="Retirer" onClick={() => setMedia((all) => all.filter((x) => x.id !== m.id))} className="p-2 text-red-400"><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      </fieldset>

      <div className="flex flex-wrap items-center gap-6">
        <Check label="Publié sur le site" checked={form.published} onChange={(published) => set({ published })} />
        <Check label="Mis en avant sur l'accueil" checked={form.featured} onChange={(featured) => set({ featured })} />
        <label className="flex items-center gap-2 text-sm">
          Ordre
          <input type="number" value={form.position} onChange={(e) => set({ position: Math.trunc(Number(e.target.value)) || 0 })} className={`${inputClass} mt-0 w-20`} />
        </label>
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex gap-3">
        <button disabled={saving || uploading} className={primaryButton}>{saving ? "Enregistrement…" : "Enregistrer"}</button>
        <button type="button" disabled={saving || uploading} onClick={onCancel} className={quietButton}>Annuler</button>
      </div>
    </form>
  );
}
