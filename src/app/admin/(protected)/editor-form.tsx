'use client';

import Image from 'next/image';
import {useRouter} from 'next/navigation';
import {useEffect, useRef, useState, type FormEvent, type ReactNode} from 'react';
import {normalizeInstagramUrl} from '@/data/instagram';

export function EditorForm({action, children, label = 'Save changes', reset = false}: {
  action: string; children: ReactNode; label?: string; reset?: boolean;
}) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ok: boolean; message: string} | null>(null);
  const [formVersion, setFormVersion] = useState(0);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setResult(null);
    const form = event.currentTarget;

    try {
      const response = await fetch('/admin/mutate', {method: 'POST', body: new FormData(form)});
      const reply = await response.json() as {message: string};
      setResult({ok: response.ok, message: reply.message});
      if (response.ok) {
        if (reset) setFormVersion(value => value + 1);
        else for (const control of form.querySelectorAll<HTMLInputElement>('input[type="file"],input[name="removeCover"]')) {
          if (control.type === 'file') control.value = '';
          else control.checked = false;
        }
        router.refresh();
      }
    } catch {
      setResult({ok: false, message: 'The server did not respond. Refresh to verify whether your changes were saved.'});
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <form className="admin-form cms-form" method="post" action="/admin/mutate" encType="multipart/form-data"
      onSubmit={save} aria-busy={pending} key={formVersion}>
      <input type="hidden" name="action" value={action} />
      {children}
      <div className="cms-submit">
        <button className="button" disabled={pending} type="submit">{pending ? 'Saving…' : label}</button>
        {result && <p className={result.ok ? 'cms-success' : 'admin-error'} role={result.ok ? 'status' : 'alert'}>{result.message}</p>}
      </div>
    </form>
  );
}

export function CoverInput({current}: {current?: string}) {
  const [preview, setPreview] = useState('');
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const source = preview || current;
  return (
    <div className="cms-cover">
      {source && <Image src={source} alt={preview ? 'Selected cover preview' : 'Current cover'} width={235} height={145} unoptimized />}
      <div>
        <label>Cover image
          <input type="file" name="cover" accept="image/jpeg,image/png,image/webp" onChange={event => {
            const file = event.target.files?.[0];
            setPreview(file ? URL.createObjectURL(file) : '');
          }} />
        </label>
        <p className="cms-note">JPEG, PNG, or WebP · up to 5 MB</p>
        {current && <label className="cms-check"><input type="checkbox" name="removeCover" /> Remove the current cover</label>}
      </div>
    </div>
  );
}

export function ReelUrlInput({initial = ''}: {initial?: string}) {
  const [url, setUrl] = useState(initial);
  const preview = normalizeInstagramUrl(url.trim(), 'reel');
  return (
    <div>
      <label>Instagram Reel URL
        <input type="url" name="url" value={url} required maxLength={1024}
          placeholder="https://www.instagram.com/reel/…" onChange={event => setUrl(event.target.value)} />
      </label>
      {preview && <a className="cms-link" href={preview} target="_blank" rel="noopener noreferrer">Preview on Instagram ↗</a>}
    </div>
  );
}
