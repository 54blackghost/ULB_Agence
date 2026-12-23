import { ImagePlus } from "lucide-react";
import { useState } from "react";
import { errorMessage } from "../../lib/errors";
import { supabase } from "../../lib/supabase";
import { ErrorText, quietButton } from "./fields";

const BUCKET = "media";
const MAX_BYTES = 10 * 1024 * 1024;

async function uploadImage(file: File): Promise<string> {
  if (!supabase) throw new Error("Supabase n'est pas configuré.");
  if (!file.type.startsWith("image/")) throw new Error("ce fichier n'est pas une image.");
  if (file.size > MAX_BYTES) throw new Error("image trop lourde (10 Mo maximum).");
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) {
    if (/bucket not found/i.test(error.message))
      throw new Error("le stockage n'est pas encore créé : exécutez supabase/migrations/20261223000000_media_storage.sql dans Supabase.");
    if (/row-level security|unauthorized/i.test(error.message)) throw new Error("ce compte n'a pas le droit d'envoyer des images.");
    throw error;
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

interface Props {
  multiple?: boolean;
  label?: string;
  onUploaded: (url: string, file: File) => void;
  /** Lets the form block saving while files are still being sent. */
  onBusyChange: (busy: boolean) => void;
}

/** Sends images from the computer to Supabase Storage and returns their public link. */
export function ImageUpload({ multiple, label, onUploaded, onBusyChange }: Props) {
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function send(files: File[]) {
    setError(null);
    onBusyChange(true);
    const failed: string[] = [];
    for (const [i, file] of files.entries()) {
      setProgress(`Envoi ${i + 1}/${files.length} : ${file.name}…`);
      try {
        onUploaded(await uploadImage(file), file);
      } catch (e) {
        failed.push(`${file.name} : ${errorMessage(e)}`);
      }
    }
    if (failed.length) setError(failed.join(" "));
    setProgress(null);
    onBusyChange(false);
  }

  return (
    <div className="space-y-2">
      {progress ? (
        <p role="status" className="break-all text-sm text-primary">{progress}</p>
      ) : (
        <label className={`${quietButton} cursor-pointer focus-within:ring-2 focus-within:ring-primary`}>
          <ImagePlus size={16} /> {label ?? (multiple ? "Choisir des images" : "Choisir une image")}
          <input
            type="file"
            accept="image/*"
            multiple={multiple}
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = "";
              if (files.length) void send(files);
            }}
          />
        </label>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
