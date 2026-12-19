import { useRef, useState } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import { useData, useToast } from '../app/providers/useAppContext';
import type { UploadBucket } from '../data/types';
import { processImageForUpload } from '../lib/imageUpload';

export function ImageUploadField({
  id,
  label,
  value,
  bucket,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  bucket: UploadBucket;
  hint?: string;
  onChange: (nextUrl: string) => void;
}) {
  const { repository } = useData();
  const { pushToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const webpFile = await processImageForUpload(file);
      const uploadedUrl = await repository.uploadImage(webpFile, bucket);
      setPreviewFailed(false);
      onChange(uploadedUrl);
      pushToast(`${label} converted to WebP and uploaded.`, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Image upload failed.';
      setError(message);
      pushToast(message, 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={(event) => void handleFileChange(event)}
          className="sr-only"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="glass-panel inline-flex min-h-[44px] items-center justify-center gap-2 rounded-pill border border-white/15 px-5 text-sm font-medium text-ink transition-colors hover:border-violet-accent/60 hover:bg-white/10 disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="h-4 w-4 text-violet-accent" aria-hidden="true" />
          )}
          <span>{uploading ? 'Processing & uploading...' : value ? 'Replace image' : 'Upload image'}</span>
        </button>

        {value ? (
          <button
            type="button"
            disabled={uploading}
            onClick={() => {
              setPreviewFailed(false);
              setError(null);
              onChange('');
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-pill border border-white/15 bg-white/5 px-4 text-sm font-medium text-muted transition-colors hover:border-red-400/40 hover:text-ink"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Remove</span>
          </button>
        ) : null}
      </div>

      <p className="text-xs text-muted">
        {hint ?? 'JPG, PNG, or WebP up to 5 MB. Automatically resized to ≤1600 px and converted to WebP.'}
      </p>

      {error ? (
        <p role="alert" className="text-xs font-medium text-red-300">
          {error}
        </p>
      ) : null}

      {value && !previewFailed ? (
        <div className="overflow-hidden rounded-2xl border border-white/12 bg-bg-2/70 p-2">
          <img
            src={value}
            alt={`${label} preview`}
            width={640}
            height={360}
            loading="lazy"
            onError={() => setPreviewFailed(true)}
            className="max-h-52 w-full rounded-xl object-cover"
          />
        </div>
      ) : null}
    </div>
  );
}
