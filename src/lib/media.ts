export type Provider = "drive" | "terabox" | "youtube" | "url";
export type MediaKind = "image" | "video";

export interface MediaSource {
  kind: MediaKind;
  provider: Provider;
  url: string;
  thumb_url: string | null;
}

function parse(url: string): URL | null {
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" ? u : null;
  } catch {
    return null;
  }
}

const isHost = (u: URL, ...domains: string[]) =>
  domains.some((d) => u.hostname === d || u.hostname.endsWith(`.${d}`));

export function detectProvider(url: string): Provider | null {
  const u = parse(url);
  if (!u) return null;
  if (isHost(u, "drive.google.com")) return "drive";
  if (isHost(u, "youtube.com", "youtu.be")) return "youtube";
  if (u.hostname.includes("terabox") || isHost(u, "1024tera.com", "teraboxapp.com")) return "terabox";
  return "url";
}

export function driveId(url: string): string | null {
  const u = parse(url);
  if (!u || !isHost(u, "drive.google.com")) return null;
  return u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] ?? u.searchParams.get("id");
}

export function youtubeId(url: string): string | null {
  const u = parse(url);
  if (!u) return null;
  const id = isHost(u, "youtu.be")
    ? u.pathname.slice(1)
    : (u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]);
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** Turns any supported link into something an <img> can load, or null when there is none. */
export function imageUrl(url: string | null, width = 1000): string | null {
  if (!url) return null;
  const provider = detectProvider(url);
  if (provider === "drive") {
    const id = driveId(url);
    return id && `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${width}`;
  }
  if (provider === "youtube") {
    const id = youtubeId(url);
    return id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  }
  return provider === "url" ? url : null;
}

export function mediaThumb(m: MediaSource, width = 1000): string | null {
  if (m.thumb_url) return imageUrl(m.thumb_url, width);
  if (m.kind === "video" && m.provider === "url") return null;
  return imageUrl(m.url, width);
}

export function embedUrl(m: MediaSource): string | null {
  if (m.provider === "drive") {
    const id = driveId(m.url);
    return id && `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
  }
  if (m.provider === "youtube") {
    const id = youtubeId(m.url);
    return id && `https://www.youtube-nocookie.com/embed/${id}`;
  }
  return null;
}

/** Returns a message for the admin when a link cannot be used, otherwise null. */
export function linkProblem(url: string): string | null {
  const provider = detectProvider(url);
  if (!provider) return "Le lien doit commencer par https://";
  if (provider === "drive" && !driveId(url))
    return "Ce lien Drive ne pointe pas vers un fichier (les dossiers ne marchent pas).";
  if (provider === "youtube" && !youtubeId(url)) return "Ce lien YouTube ne pointe pas vers une vidéo.";
  return null;
}
