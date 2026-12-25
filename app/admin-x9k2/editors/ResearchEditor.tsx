"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader, Select } from "./shared";

type Pub = { title: string; venue: string; year: string; role: string; summary: string; link?: string; status: "published"|"ongoing"|"submitted"; visible?: boolean };

function parse(src: string): Pub[] {
  try {
    const m = src.match(/export const publications[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const publications[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: Pub[]): string {
  return `export type Publication = {
  title: string; venue: string; year: string; role: string; summary: string; link?: string; status: "published"|"ongoing"|"submitted"; visible?: boolean;
};\n\nexport const publications: Publication[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function ResearchEditor({ token }: { token: string }) {
  const [items, setItems] = useState<Pub[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "research").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "research", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof Pub, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Research" description="Publications and technical reports shown on the Research page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((p, i) => (
        <SectionCard key={i} title={p.title || `Item ${i+1}`}
          visible={p.visible}
          onToggleVisible={()=>setItems(x=>x.map((r,j)=>j===i?{...r,visible:r.visible===false?true:false}:r))}
          onRemove={()=>setItems(x=>x.filter((_,j)=>j!==i))}>
          <Field label="Title"><Input value={p.title} onChange={v=>upd(i,"title",v)} /></Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Venue"><Input value={p.venue} onChange={v=>upd(i,"venue",v)} /></Field>
            <Field label="Year"><Input value={p.year} onChange={v=>upd(i,"year",v)} /></Field>
            <Field label="Role"><Input value={p.role} onChange={v=>upd(i,"role",v)} /></Field>
            <Field label="Status"><Select value={p.status} onChange={v=>upd(i,"status",v)} options={["published","ongoing","submitted"]} /></Field>
            <Field label="Link (optional)"><Input value={p.link??""} onChange={v=>upd(i,"link",v)} placeholder="https://..." /></Field>
          </div>
          <Field label="Summary"><Textarea value={p.summary} onChange={v=>upd(i,"summary",v)} rows={3} /></Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{title:"",venue:"",year:"",role:"",summary:"",status:"ongoing"}])} label="Add publication" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
