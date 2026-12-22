import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, X } from "lucide-react";
import type { Project, ProjectMedia } from "../../lib/content";
import { embedUrl, imageUrl } from "../../lib/media";
import { MediaThumb } from "./MediaThumb";

function MediaItem({ media, title }: { media: ProjectMedia; title: string }) {
  const label = media.caption || title;
  const embed = media.kind === "video" ? embedUrl(media) : null;
  const image = media.kind === "image" ? imageUrl(media.url, 1600) : null;

  let content;
  if (embed) {
    content = (
      <iframe
        src={embed}
        title={label}
        loading="lazy"
        allow="autoplay; fullscreen; encrypted-media"
        allowFullScreen
        className="aspect-video w-full rounded-xl bg-black"
      />
    );
  } else if (media.kind === "video" && media.provider === "url") {
    content = <video src={media.url} controls preload="metadata" className="max-h-[75vh] w-full rounded-xl bg-black" />;
  } else if (image) {
    content = (
      <img src={image} alt={label} loading="lazy" referrerPolicy="no-referrer" className="mx-auto max-h-[80vh] rounded-xl object-contain" />
    );
  } else {
    // TeraBox has no public player: open the share page instead.
    content = (
      <a href={media.url} target="_blank" rel="noreferrer" className="group relative block aspect-video overflow-hidden rounded-xl">
        <MediaThumb media={media} alt={label} width={1600} />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground">
          {media.kind === "video" ? "Watch on TeraBox" : "View on TeraBox"} <ArrowUpRight size={14} />
        </span>
      </a>
    );
  }
  return (
    <figure>
      {content}
      {media.caption && <figcaption className="mt-2 text-sm text-muted-foreground">{media.caption}</figcaption>}
    </figure>
  );
}

export function ProjectDialog({ project, onClose }: { project: Project | undefined; onClose: () => void }) {
  return (
    <Dialog.Root open={Boolean(project)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className="dark fixed inset-x-0 bottom-0 top-4 z-50 mx-auto max-w-4xl overflow-y-auto rounded-t-3xl border border-border bg-background p-6 text-foreground sm:bottom-4 sm:rounded-3xl sm:p-10 focus:outline-none"
        >
          {project && (
            <>
              <Dialog.Close aria-label="Close" className="sticky top-0 z-10 float-right grid h-10 w-10 place-items-center rounded-full bg-surface-elevated hover:text-primary transition">
                <X size={18} />
              </Dialog.Close>
              <p className="text-sm text-primary">{[project.category, project.client_name].filter(Boolean).join(" · ")}</p>
              <Dialog.Title className="mt-1 font-display text-3xl font-bold">{project.title}</Dialog.Title>
              {project.description && <p className="mt-4 max-w-2xl whitespace-pre-line text-muted-foreground">{project.description}</p>}
              {project.project_url && (
                <a href={project.project_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm text-primary hover:underline">
                  Visit project <ArrowUpRight size={14} />
                </a>
              )}
              <div className="mt-8 space-y-6">
                {project.project_media.map((m) => (
                  <MediaItem key={m.id} media={m} title={project.title} />
                ))}
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
