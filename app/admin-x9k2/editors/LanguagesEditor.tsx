"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader, Select } from "./shared";

type L = { name: string; level: string; visible?: boolean };

function parse(src: string): L[] {
  try {
    const m = src.match(/export const spokenLanguages[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const spokenLanguages[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: L[]): string {
  return `export const spokenLanguages: { name: string; level: "Native"|"Fluent"|"Conversational"|"Basic"; visible?: boolean }[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function LanguagesEditor({ token }: { token: string }) {
  const [items, setItems] = useState<L[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "languages").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "languages", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof L, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Languages" description="Spoken languages shown on the About page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((l, i) => (
        <SectionCard key={i} title={l.name || `Language ${i+1}`}
          visible={l.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Language"><Input value={l.name} onChange={v=>upd(i,"name",v)} /></Field>
            <Field label="Level"><Select value={l.level} onChange={v=>upd(i,"level",v)} options={["Native","Fluent","Conversational","Basic"]} /></Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{name:"",level:"Conversational"}])} label="Add language" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
