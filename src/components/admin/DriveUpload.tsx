import { Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { connectDrive, driveConnected, driveUploadEnabled, loadGoogleScript, uploadToDrive } from "../../lib/drive-upload";
import { errorMessage } from "../../lib/errors";
import { ErrorText, quietButton } from "./fields";

interface Props {
  accept: string;
  multiple?: boolean;
  onUploaded: (url: string, file: File) => void;
  /** Lets the form block saving while files are still being sent. */
  onBusyChange: (busy: boolean) => void;
}

export function DriveUpload({ accept, multiple, onUploaded, onBusyChange }: Props) {
  const [connected, setConnected] = useState(driveConnected);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(loadGoogleScript, []);
  if (!driveUploadEnabled) return null;

  async function connect() {
    setError(null);
    try {
      await connectDrive();
      setConnected(true);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function send(files: File[]) {
    setError(null);
    onBusyChange(true);
    const failed: string[] = [];
    for (const [i, file] of files.entries()) {
      const show = (percent: number) => setProgress(`Envoi ${i + 1}/${files.length} : ${file.name} (${percent} %)`);
      show(0);
      try {
        onUploaded(await uploadToDrive(file, show), file);
      } catch (e) {
        failed.push(`${file.name} : ${errorMessage(e)}`);
      }
    }
    if (failed.length) setError(failed.join(" "));
    setProgress(null);
    setConnected(driveConnected());
    onBusyChange(false);
  }

  return (
    <div className="space-y-2">
      {progress ? (
        <p role="status" className="break-all text-sm text-primary">{progress}</p>
      ) : connected ? (
        <label className={`${quietButton} cursor-pointer focus-within:ring-2 focus-within:ring-primary`}>
          <Upload size={16} /> {multiple ? "Envoyer des fichiers sur Drive" : "Envoyer une image sur Drive"}
          <input
            type="file"
            accept={accept}
            multiple={multiple}
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = "";
              if (files.length) void send(files);
            }}
          />
        </label>
      ) : (
        <button type="button" onClick={connect} className={quietButton}>
          <Upload size={16} /> Connecter Google Drive
        </button>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
