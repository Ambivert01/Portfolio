"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader, Select } from "./shared";

type O = { repo: string; role: string; description: string; stars: string; link: string; year?: string; visible?: boolean };

function parse(src: string): O[] {
  try {
    const m = src.match(/export const openSource[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const openSource[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: O[]): string {
  return `export type OSSContribution = { repo: string; role: "Maintainer"|"Contributor"; description: string; stars: string; link: string; year?: string; visible?: boolean; };\n\nexport const openSource: OSSContribution[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function OpenSourceEditor({ token }: { token: string }) {
  const [items, setItems] = useState<O[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "openSource").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "openSource", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof O, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Open Source" description="OSS contributions shown on the Writing page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((o, i) => (
        <SectionCard key={i} title={o.repo || `Repo ${i+1}`}
          visible={o.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Repo"><Input value={o.repo} onChange={v=>upd(i,"repo",v)} placeholder="org/repo" /></Field>
            <Field label="Role"><Select value={o.role} onChange={v=>upd(i,"role",v)} options={["Maintainer","Contributor"]} /></Field>
            <Field label="Stars"><Input value={o.stars} onChange={v=>upd(i,"stars",v)} placeholder="1.2k" /></Field>
            <Field label="Year"><Input value={o.year??""} onChange={v=>upd(i,"year",v)} /></Field>
            <Field label="Link"><Input value={o.link} onChange={v=>upd(i,"link",v)} /></Field>
          </div>
          <Field label="Description"><Textarea value={o.description} onChange={v=>upd(i,"description",v)} rows={2} /></Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{repo:"",role:"Contributor",description:"",stars:"",link:""}])} label="Add contribution" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
