import { useState, type FormEvent } from "react";
import type { Product } from "../../lib/content";
import { errorMessage } from "../../lib/errors";
import { imageUrl, linkProblem } from "../../lib/media";
import { supabase } from "../../lib/supabase";
import { MediaThumb } from "../ulb/MediaThumb";
import { DriveUpload } from "./DriveUpload";
import { ImageUpload } from "./ImageUpload";
import { Check, ErrorText, Field, inputClass, primaryButton, quietButton } from "./fields";

const emptyProduct = (): Product => ({
  id: crypto.randomUUID(),
  name: "",
  description: "",
  category: "",
  owner: "ulb",
  client_name: "",
  price: "",
  product_url: null,
  cover_url: null,
  featured: false,
  published: true,
  position: 0,
});

interface Props {
  product: Product | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function ProductForm({ product, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<Product>(() => product ?? emptyProduct());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (patch: Partial<Product>) => setForm((f) => ({ ...f, ...patch }));

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const cover = form.cover_url?.trim() || null;
    if (cover && (linkProblem(cover) || !imageUrl(cover))) {
      setError(`Image : ${linkProblem(cover) ?? "TeraBox ne permet pas d'afficher l'image, utilisez un lien Drive."}`);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const { error } = await supabase
        .from("products")
        .upsert({ ...form, cover_url: cover, product_url: form.product_url?.trim() || null });
      if (error) throw error;
      onSaved();
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <h2 className="font-display text-2xl font-bold">{product ? "Modifier le produit" : "Nouveau produit"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom">
          <input required value={form.name} onChange={(e) => set({ name: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Créé par">
          <select value={form.owner} onChange={(e) => set({ owner: e.target.value as Product["owner"] })} className={`${inputClass} bg-surface`}>
            <option value="ulb">ULB Agence</option>
            <option value="client">Un client</option>
          </select>
        </Field>
        {form.owner === "client" && (
          <Field label="Nom du client">
            <input required value={form.client_name} onChange={(e) => set({ client_name: e.target.value })} className={inputClass} />
          </Field>
        )}
        <Field label="Catégorie">
          <input value={form.category} onChange={(e) => set({ category: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Prix" hint="Texte libre, par exemple : 15 000 FCFA">
          <input value={form.price} onChange={(e) => set({ price: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Lien du produit" hint="Sans lien, le bouton ouvre WhatsApp avec le nom du produit.">
          <input type="url" pattern="https?://.*" placeholder="https://" value={form.product_url ?? ""} onChange={(e) => set({ product_url: e.target.value })} className={inputClass} />
        </Field>
      </div>
      <Field label="Description">
        <textarea rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} className={inputClass} />
      </Field>
      <div className="space-y-3">
        <p className="text-sm">Image du produit</p>
        <ImageUpload label={form.cover_url ? "Remplacer l'image" : "Choisir une image"} onBusyChange={setUploading} onUploaded={(url) => set({ cover_url: url })} />
        <Field label="Ou coller un lien (Drive partagé ou lien direct)">
          <input value={form.cover_url ?? ""} placeholder="https://drive.google.com/file/d/…" onChange={(e) => set({ cover_url: e.target.value })} className={inputClass} />
        </Field>
        <DriveUpload accept="image/*" onBusyChange={setUploading} onUploaded={(url) => set({ cover_url: url })} />
        {form.cover_url && (
          <div className="flex items-end gap-3">
            <div className="relative h-32 w-44 overflow-hidden rounded-xl">
              <MediaThumb media={{ kind: "image", provider: "url", url: form.cover_url, thumb_url: null }} alt="Aperçu" width={400} />
            </div>
            <button type="button" onClick={() => set({ cover_url: null })} className="text-sm text-red-400 hover:underline">Retirer l'image</button>
          </div>
        )}
      </div>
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
