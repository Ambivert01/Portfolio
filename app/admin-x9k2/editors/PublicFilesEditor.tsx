"use client";
import { useState, useEffect, useRef } from "react";
import { EditorHeader } from "./shared";

type FileEntry = { name: string; path: string; size: number };

export default function PublicFilesEditor({ token }: { token: string }) {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function loadFiles() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/files", { headers: { "x-admin-token": token } });
      if (res.ok) { const d = await res.json(); setFiles(d.files ?? []); }
    } finally { setLoading(false); }
  }

  useEffect(() => { loadFiles(); }, [token]);

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setStatus("");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/files", { method: "POST", headers: { "x-admin-token": token }, body: fd });
    setUploading(false);
    if (res.ok) { setStatus(`✓ Uploaded ${file.name}`); loadFiles(); }
    else { setStatus("✗ Upload failed"); }
    if (inputRef.current) inputRef.current.value = "";
  }

  async function deleteFile(path: string) {
    if (!confirm(`Delete ${path}?`)) return;
    const res = await fetch("/api/admin/files", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "x-admin-token": token },
      body: JSON.stringify({ path }),
    });
    if (res.ok) { setStatus(`✓ Deleted`); loadFiles(); }
    else setStatus("✗ Delete failed");
  }

  return (
    <div className="max-w-3xl flex flex-col gap-5">
      <EditorHeader title="Public Files" description="All files in /public — upload images, PDFs, favicons, OG images, profile photos." />

      <div className="flex items-center gap-3">
        <label className="cursor-pointer rounded-md border border-dashed border-accent/40 px-4 py-2 text-sm text-accent hover:border-accent hover:bg-accent/5 transition-colors">
          {uploading ? "Uploading…" : "Upload file"}
          <input ref={inputRef} type="file" className="hidden" onChange={upload} />
        </label>
        {status && <span className="text-xs text-fg-muted">{status}</span>}
      </div>

      {loading ? (
        <p className="text-sm text-fg-subtle">Loading…</p>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-bg-elevated">
                <th className="px-4 py-2 text-left font-mono text-xs text-fg-subtle">File</th>
                <th className="px-4 py-2 text-left font-mono text-xs text-fg-subtle">Size</th>
                <th className="px-4 py-2 text-left font-mono text-xs text-fg-subtle">Preview</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {files.map((f) => {
                const isImg = /\.(png|jpg|jpeg|gif|svg|webp|avif|ico)$/i.test(f.name);
                return (
                  <tr key={f.path} className="border-b border-border/50 hover:bg-bg-elevated/40">
                    <td className="px-4 py-2 font-mono text-xs text-fg">{f.path}</td>
                    <td className="px-4 py-2 text-xs text-fg-muted">{(f.size/1024).toFixed(1)}KB</td>
                    <td className="px-4 py-2">
                      {isImg && <img src={f.path} alt="" className="h-8 w-auto rounded object-contain border border-border" />}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button onClick={()=>deleteFile(f.path)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
