"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type P = { outlet: string; title: string; year: string; link: string; visible?: boolean };

function parse(src: string): P[] {
  try {
    const m = src.match(/export const press[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const press[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: P[]): string {
  return `export const press: { outlet: string; title: string; year: string; link: string; visible?: boolean }[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function PressEditor({ token }: { token: string }) {
  const [items, setItems] = useState<P[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "press").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "press", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof P, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Press" description="Press mentions shown on the About page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((p, i) => (
        <SectionCard key={i} title={p.title || `Item ${i+1}`}
          visible={p.visible}
          onToggleVisible={()=>setItems(x=>x.map((r,j)=>j===i?{...r,visible:r.visible===false?true:false}:r))}
          onRemove={()=>setItems(x=>x.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Outlet"><Input value={p.outlet} onChange={v=>upd(i,"outlet",v)} /></Field>
            <Field label="Year"><Input value={p.year} onChange={v=>upd(i,"year",v)} /></Field>
            <Field label="Title"><Input value={p.title} onChange={v=>upd(i,"title",v)} /></Field>
            <Field label="Link"><Input value={p.link} onChange={v=>upd(i,"link",v)} /></Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{outlet:"",title:"",year:"",link:""}])} label="Add press mention" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
