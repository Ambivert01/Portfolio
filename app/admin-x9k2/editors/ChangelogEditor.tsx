"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader, StringListEditor } from "./shared";

type C = { version: string; date: string; changes: string[] };

function parse(src: string): C[] {
  try {
    const m = src.match(/export const changelog[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const changelog[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: C[]): string {
  return `export const changelog: { version: string; date: string; changes: string[] }[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function ChangelogEditor({ token }: { token: string }) {
  const [items, setItems] = useState<C[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "changelog").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "changelog", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: "version"|"date", val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }
  function updChanges(i: number, changes: string[]) { setItems(p=>p.map((x,j)=>j===i?{...x,changes}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Changelog" description="Site update history shown on the Changelog page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((c, i) => (
        <SectionCard key={i} title={`${c.version} — ${c.date}`} onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Version"><Input value={c.version} onChange={v=>upd(i,"version",v)} placeholder="v1.0.0" /></Field>
            <Field label="Date"><Input value={c.date} onChange={v=>upd(i,"date",v)} placeholder="2026-07" /></Field>
          </div>
          <Field label="Changes">
            <StringListEditor value={c.changes} onChange={v=>updChanges(i,v)} placeholder="What changed..." />
          </Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{version:"",date:"",changes:[""]}])} label="Add version" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
