// Direct browser -> Google Drive upload. The "drive.file" scope only gives
// access to files created by this site, not to the rest of the Drive.
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const FOLDER = "ULB Agence - Site web";
const API = "https://www.googleapis.com";

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
export const driveUploadEnabled = Boolean(clientId);

interface TokenResponse {
  access_token?: string;
  expires_in?: number | string;
  error?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient(config: {
            client_id: string;
            scope: string;
            callback: (r: TokenResponse) => void;
            error_callback: (e: { type: string }) => void;
          }): { requestAccessToken(): void };
        };
      };
    };
  }
}

let token: { value: string; expiresAt: number } | null = null;
let folderId: string | null = null;

export const driveConnected = () => token !== null && Date.now() < token.expiresAt;

/** Preload so the sign-in popup opens straight from the click and is not blocked. */
export function loadGoogleScript() {
  if (!clientId || document.getElementById("google-gsi")) return;
  const s = document.createElement("script");
  s.id = "google-gsi";
  s.src = "https://accounts.google.com/gsi/client";
  s.async = true;
  s.onerror = () => s.remove();
  document.head.append(s);
}

export function connectDrive(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!clientId || !window.google) {
      loadGoogleScript();
      reject(new Error("Google n'est pas encore chargé, réessayez dans un instant."));
      return;
    }
    window.google.accounts.oauth2
      .initTokenClient({
        client_id: clientId,
        scope: SCOPE,
        callback: (r) => {
          if (!r.access_token) {
            reject(new Error("Google Drive a refusé la connexion."));
            return;
          }
          token = { value: r.access_token, expiresAt: Date.now() + (Number(r.expires_in) - 60) * 1000 };
          folderId = null;
          resolve();
        },
        error_callback: () => reject(new Error("Connexion à Google Drive annulée.")),
      })
      .requestAccessToken();
  });
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${token?.value}`, "Content-Type": "application/json", ...init.headers },
  });
  if (!res.ok) throw new Error(`Google Drive a répondu ${res.status}.`);
  return res.json();
}

async function getFolder(): Promise<string> {
  if (folderId) return folderId;
  const q = `name = '${FOLDER}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const found = await api<{ files: { id: string }[] }>(`/drive/v3/files?fields=files(id)&q=${encodeURIComponent(q)}`);
  const folder =
    found.files[0] ??
    (await api<{ id: string }>("/drive/v3/files?fields=id", {
      method: "POST",
      body: JSON.stringify({ name: FOLDER, mimeType: "application/vnd.google-apps.folder" }),
    }));
  folderId = folder.id;
  return folder.id;
}

/** Uploads a file, makes it readable by anyone with the link, and returns that link. */
export async function uploadToDrive(file: File, onProgress: (percent: number) => void): Promise<string> {
  if (!driveConnected()) throw new Error("Session Google Drive expirée : reconnectez-vous.");
  const parent = await getFolder();
  const start = await fetch(`${API}/upload/drive/v3/files?uploadType=resumable&fields=id`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token?.value}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": file.type || "application/octet-stream",
    },
    body: JSON.stringify({ name: file.name, parents: [parent] }),
  });
  const session = start.headers.get("Location");
  if (!start.ok || !session) throw new Error(`Google Drive a refusé l'envoi (${start.status}).`);

  const id = await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", session);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve((JSON.parse(xhr.responseText) as { id: string }).id)
        : reject(new Error(`L'envoi a échoué (${xhr.status}).`));
    xhr.onerror = () => reject(new Error("Connexion perdue pendant l'envoi."));
    xhr.send(file);
  });

  await api(`/drive/v3/files/${id}/permissions`, {
    method: "POST",
    body: JSON.stringify({ role: "reader", type: "anyone" }),
  });
  return `https://drive.google.com/file/d/${id}/view`;
}
