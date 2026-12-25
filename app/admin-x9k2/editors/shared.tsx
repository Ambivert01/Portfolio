"use client";
import { useState, useEffect, useCallback } from "react";

// ── API helpers ──────────────────────────────────────────────────────────────

export async function fetchContent(token: string, file: string): Promise<string> {
  const res = await fetch(`/api/admin/content?file=${file}`, {
    headers: { "x-admin-token": token },
  });
  if (!res.ok) throw new Error("Failed to load");
  const { src } = await res.json();
  return src;
}

export async function saveContent(token: string, file: string, src: string): Promise<void> {
  const res = await fetch("/api/admin/content", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": token },
    body: JSON.stringify({ file, src }),
  });
  if (!res.ok) throw new Error("Failed to save");
}

// ── useContent hook ──────────────────────────────────────────────────────────

export function useContent<T>(token: string, file: string, parse: (src: string) => T) {
  const [data, setData] = useState<T | null>(null);
  const [src, setSrc] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");

  useEffect(() => {
    setLoading(true);
    fetchContent(token, file)
      .then(s => { setSrc(s); setData(parse(s)); setLoading(false); })
      .catch(() => setLoading(false));
  }, [file, token]);

  const save = useCallback(async (newSrc: string) => {
    setSaving(true);
    setStatus("idle");
    try {
      await saveContent(token, file, newSrc);
      setSrc(newSrc);
      setData(parse(newSrc));
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 2500);
    } catch {
      setStatus("error");
    } finally {
      setSaving(false);
    }
  }, [token, file]);

  return { data, src, loading, saving, status, save, setData, setSrc };
}

// ── Serializers ──────────────────────────────────────────────────────────────

export function serialize(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

// Rebuild a TS file from a named export
export function buildExport(exportName: string, value: unknown, extraTypes = ""): string {
  return `${extraTypes}export const ${exportName} = ${serialize(value)} as const;\n`;
}

// ── UI primitives ────────────────────────────────────────────────────────────

export function SaveBar({ saving, status, onSave }: { saving: boolean; status: string; onSave: () => void }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={onSave}
        disabled={saving}
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
      {status === "saved" && <span className="text-xs text-green-400">✓ Saved</span>}
      {status === "error" && <span className="text-xs text-red-400">✗ Error saving</span>}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-mono text-xs uppercase tracking-wider text-fg-subtle">{label}</label>
      {children}
    </div>
  );
}

export function Input({ value, onChange, placeholder, type = "text" }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="rounded-md border border-border bg-bg-inset px-3 py-2 text-sm text-fg outline-none focus:border-accent w-full"
    />
  );
}

export function Textarea({ value, onChange, rows = 3, placeholder }: {
  value: string; onChange: (v: string) => void; rows?: number; placeholder?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      rows={rows}
      placeholder={placeholder}
      className="rounded-md border border-border bg-bg-inset px-3 py-2 text-sm text-fg outline-none focus:border-accent w-full resize-y font-mono"
    />
  );
}

export function Select({ value, onChange, options }: {
  value: string; onChange: (v: string) => void; options: string[];
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="rounded-md border border-border bg-bg-inset px-3 py-2 text-sm text-fg outline-none focus:border-accent w-full"
    >
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function SectionCard({ title, children, onRemove, visible, onToggleVisible }: {
  title: string; children: React.ReactNode; onRemove?: () => void;
  visible?: boolean; onToggleVisible?: () => void;
}) {
  return (
    <div className={`rounded-xl border bg-bg-elevated p-5 flex flex-col gap-4 transition-opacity ${visible === false ? "border-border/40 opacity-60" : "border-border"}`}>
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">{title}</p>
        <div className="flex items-center gap-2">
          {onToggleVisible && (
            <button
              onClick={onToggleVisible}
              title={visible === false ? "Show publicly" : "Hide from public"}
              className={`text-xs px-2 py-0.5 rounded border transition-colors ${
                visible === false
                  ? "border-fg-subtle text-fg-subtle hover:border-accent hover:text-accent"
                  : "border-signal-green/60 text-signal-green hover:border-red-400 hover:text-red-400"
              }`}
            >
              {visible === false ? "👁 hidden" : "👁 visible"}
            </button>
          )}
          {onRemove && (
            <button onClick={onRemove} className="text-xs text-red-400 hover:text-red-300 transition-colors">
              Remove
            </button>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

export function AddButton({ onClick, label = "Add item" }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      className="rounded-md border border-dashed border-accent/40 px-4 py-2 text-sm text-accent hover:border-accent hover:bg-accent/5 transition-colors"
    >
      + {label}
    </button>
  );
}

export function StringListEditor({ value, onChange, placeholder }: {
  value: string[]; onChange: (v: string[]) => void; placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      {value.map((item, i) => (
        <div key={i} className="flex gap-2">
          <input
            value={item}
            onChange={e => { const n = [...value]; n[i] = e.target.value; onChange(n); }}
            placeholder={placeholder}
            className="flex-1 rounded-md border border-border bg-bg-inset px-3 py-1.5 text-sm text-fg outline-none focus:border-accent"
          />
          <button onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-xs text-red-400 hover:text-red-300 px-2">✕</button>
        </div>
      ))}
      <button
        onClick={() => onChange([...value, ""])}
        className="self-start text-xs text-accent hover:text-accent2 transition-colors"
      >
        + Add
      </button>
    </div>
  );
}

export function Loader() {
  return <div className="flex items-center justify-center py-20 text-fg-subtle text-sm">Loading…</div>;
}

export function EditorHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-display text-xl font-medium text-fg">{title}</h2>
      {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
    </div>
  );
}
