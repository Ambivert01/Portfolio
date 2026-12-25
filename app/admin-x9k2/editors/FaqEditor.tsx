"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type F = { q: string; a: string };

function parse(src: string): F[] {
  try {
    const m = src.match(/export const faqs[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const faqs[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: F[]): string {
  return `export const faqs: { q: string; a: string }[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function FaqEditor({ token }: { token: string }) {
  const [items, setItems] = useState<F[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "faq").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "faq", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof F, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="FAQ" description="Frequently asked questions shown on the Contact page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((f, i) => (
        <SectionCard key={i} title={f.q || `Q${i+1}`} onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <Field label="Question"><Input value={f.q} onChange={v=>upd(i,"q",v)} /></Field>
          <Field label="Answer"><Textarea value={f.a} onChange={v=>upd(i,"a",v)} rows={3} /></Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{q:"",a:""}])} label="Add FAQ" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
