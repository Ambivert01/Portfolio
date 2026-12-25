"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader, Select } from "./shared";

type L = { org: string; role: string; period: string; type: string; description: string; visible?: boolean };

function parse(src: string): L[] {
  try {
    const m = src.match(/export const leadership[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const leadership[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: L[]): string {
  return `export type LeadershipItem = { org: string; role: string; period: string; type: "leadership"|"mentorship"|"volunteering"|"community"; description: string; visible?: boolean; };\n\nexport const leadership: LeadershipItem[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function LeadershipEditor({ token }: { token: string }) {
  const [items, setItems] = useState<L[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "leadership").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "leadership", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof L, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Leadership & Community" description="Roles shown on the About page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((l, i) => (
        <SectionCard key={i} title={l.role || `Item ${i+1}`}
          visible={l.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Role"><Input value={l.role} onChange={v=>upd(i,"role",v)} /></Field>
            <Field label="Organisation"><Input value={l.org} onChange={v=>upd(i,"org",v)} /></Field>
            <Field label="Period"><Input value={l.period} onChange={v=>upd(i,"period",v)} /></Field>
            <Field label="Type"><Select value={l.type} onChange={v=>upd(i,"type",v)} options={["leadership","mentorship","volunteering","community"]} /></Field>
          </div>
          <Field label="Description"><Textarea value={l.description} onChange={v=>upd(i,"description",v)} rows={2} /></Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{org:"",role:"",period:"",type:"community",description:""}])} label="Add role" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
