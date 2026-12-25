"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader, StringListEditor } from "./shared";

type Group = { group: string; items: string[] };

function parse(src: string): Group[] {
  try {
    const m = src.match(/export const skillGroups[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const skillGroups[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(groups: Group[]): string {
  return `export const skillGroups: { group: string; items: string[] }[] = ${JSON.stringify(groups, null, 2)};\n`;
}

export default function SkillsEditor({ token }: { token: string }) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "skills").then(src => { setGroups(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "skills", serialize(groups)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function updName(i: number, val: string) { setGroups(p=>p.map((x,j)=>j===i?{...x,group:val}:x)); }
  function updItems(i: number, items: string[]) { setGroups(p=>p.map((x,j)=>j===i?{...x,items}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Skills" description="Tech stack grouped by category. Each group shows as a card on the Stack page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {groups.map((g, i) => (
        <SectionCard key={i} title={g.group || `Group ${i+1}`} onRemove={()=>setGroups(p=>p.filter((_,j)=>j!==i))}>
          <Field label="Group name"><Input value={g.group} onChange={v=>updName(i,v)} /></Field>
          <Field label="Items (one per row)">
            <StringListEditor value={g.items} onChange={v=>updItems(i,v)} placeholder="e.g. React" />
          </Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setGroups(p=>[...p,{group:"",items:[]}])} label="Add group" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
