"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader, Select } from "./shared";

type Article = { title: string; platform: string; year: string; summary: string; link: string; visible?: boolean };

function parse(src: string): Article[] {
  try {
    const m = src.match(/export const articles[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const articles[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: Article[]): string {
  return `export type Article = { title: string; platform: "Personal"|"Medium"|"Dev.to"; year: string; summary: string; link: string; visible?: boolean; };\n\nexport const articles: Article[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function WritingEditor({ token }: { token: string }) {
  const [items, setItems] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "writing").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "writing", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof Article, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Writing" description="Blog posts and articles shown on the Writing page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((a, i) => (
        <SectionCard key={i} title={a.title || `Article ${i+1}`}
          visible={a.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <Field label="Title"><Input value={a.title} onChange={v=>upd(i,"title",v)} /></Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Platform"><Select value={a.platform} onChange={v=>upd(i,"platform",v)} options={["Personal","Medium","Dev.to"]} /></Field>
            <Field label="Year"><Input value={a.year} onChange={v=>upd(i,"year",v)} /></Field>
            <Field label="Link"><Input value={a.link} onChange={v=>upd(i,"link",v)} placeholder="https://..." /></Field>
          </div>
          <Field label="Summary"><Textarea value={a.summary} onChange={v=>upd(i,"summary",v)} rows={2} /></Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{title:"",platform:"Personal",year:"",summary:"",link:""}])} label="Add article" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
