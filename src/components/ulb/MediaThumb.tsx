import { Image as ImageIcon, Play } from "lucide-react";
import { useState } from "react";
import { mediaThumb, type MediaSource } from "../../lib/media";

/** Cover image for a media item; shows a neutral tile when no preview is available. */
export function MediaThumb({ media, alt, width = 1000 }: { media?: MediaSource; alt: string; width?: number }) {
  const src = media ? mediaThumb(media, width) : null;
  const [failed, setFailed] = useState<string | null>(null);
  const isVideo = media?.kind === "video";
  return (
    <>
      {src && failed !== src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(src)}
          className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition duration-700"
        />
      ) : (
        <div role="img" aria-label={alt} className="absolute inset-0 grid place-items-center bg-surface-elevated text-muted-foreground">
          {!isVideo && <ImageIcon size={28} />}
        </div>
      )}
      {isVideo && (
        <span className="absolute inset-0 grid place-items-center pointer-events-none">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-background/70 text-primary">
            <Play size={20} fill="currentColor" />
          </span>
        </span>
      )}
    </>
  );
}
