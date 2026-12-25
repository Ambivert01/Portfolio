"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader, Select } from "./shared";

type V = { title: string; status: string; description: string; visible?: boolean };

function parse(src: string): V[] {
  try {
    const m = src.match(/export const visionBoard[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const visionBoard[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: V[]): string {
  return `export type VisionItem = { title: string; status: "idea"|"building"|"shipped"; description: string; visible?: boolean; };\n\nexport const visionBoard: VisionItem[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function VisionEditor({ token }: { token: string }) {
  const [items, setItems] = useState<V[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "vision").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "vision", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof V, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Vision Board" description="Long-term goals shown on the About page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((v, i) => (
        <SectionCard key={i} title={v.title || `Item ${i+1}`}
          visible={v.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Title"><Input value={v.title} onChange={x=>upd(i,"title",x)} /></Field>
            <Field label="Status"><Select value={v.status} onChange={x=>upd(i,"status",x)} options={["idea","building","shipped"]} /></Field>
          </div>
          <Field label="Description"><Textarea value={v.description} onChange={x=>upd(i,"description",x)} rows={2} /></Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{title:"",status:"idea",description:""}])} label="Add vision item" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
