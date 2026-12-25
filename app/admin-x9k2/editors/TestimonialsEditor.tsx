"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type T = { quote: string; name: string; title: string; avatarInitials: string; visible?: boolean };

function parse(src: string): T[] {
  try {
    const m = src.match(/export const testimonials[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const testimonials[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: T[]): string {
  return `export type Testimonial = { quote: string; name: string; title: string; avatarInitials: string; visible?: boolean; };\n\nexport const testimonials: Testimonial[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function TestimonialsEditor({ token }: { token: string }) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "testimonials").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "testimonials", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof T, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Testimonials" description="Quotes shown on the homepage." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((t, i) => (
        <SectionCard key={i} title={t.name || `Testimonial ${i+1}`}
          visible={t.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <Field label="Quote"><Textarea value={t.quote} onChange={v=>upd(i,"quote",v)} rows={3} /></Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Name"><Input value={t.name} onChange={v=>upd(i,"name",v)} /></Field>
            <Field label="Title / Role"><Input value={t.title} onChange={v=>upd(i,"title",v)} /></Field>
            <Field label="Initials"><Input value={t.avatarInitials} onChange={v=>upd(i,"avatarInitials",v)} placeholder="AB" /></Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{quote:"",name:"",title:"",avatarInitials:""}])} label="Add testimonial" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
