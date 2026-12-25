"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type M = { label: string; description: string; href: string };

function parse(src: string): M[] {
  try {
    const m = src.match(/export const mediaDownloads[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const mediaDownloads[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: M[]): string {
  return `export const mediaDownloads: { label: string; description: string; href: string }[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function MediaEditor({ token }: { token: string }) {
  const [items, setItems] = useState<M[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "media").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "media", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof M, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Media & Downloads" description="Downloadable files (resume PDF etc.)." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((m, i) => (
        <SectionCard key={i} title={m.label || `Item ${i+1}`} onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Label"><Input value={m.label} onChange={v=>upd(i,"label",v)} /></Field>
            <Field label="Href / path"><Input value={m.href} onChange={v=>upd(i,"href",v)} placeholder="/resume.pdf" /></Field>
            <Field label="Description"><Input value={m.description} onChange={v=>upd(i,"description",v)} /></Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{label:"",description:"",href:""}])} label="Add download" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
