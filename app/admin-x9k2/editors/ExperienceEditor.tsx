"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type Item = { org: string; role: string; period: string; summary: string; current?: boolean; visible?: boolean };

function parse(src: string): Item[] {
  try {
    const m = src.match(/export const experience[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const experience[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g, "$1"));
  } catch { return []; }
}

function serialize(items: Item[]): string {
  return `export type ExperienceItem = {
  org: string; role: string; period: string; summary: string; current?: boolean; visible?: boolean;
};\n\nexport const experience: ExperienceItem[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function ExperienceEditor({ token }: { token: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "experience").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "experience", serialize(items)); setStatus("saved"); setTimeout(() => setStatus("idle"), 2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof Item, val: string | boolean) {
    setItems(p => p.map((x, j) => j === i ? { ...x, [key]: val } : x));
  }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Experience" description="Work timeline on the Experience page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((item, i) => (
        <SectionCard key={i} title={item.role || `Item ${i+1}`}
          visible={item.visible}
          onToggleVisible={() => setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={() => setItems(p => p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Role"><Input value={item.role} onChange={v=>upd(i,"role",v)} /></Field>
            <Field label="Organisation"><Input value={item.org} onChange={v=>upd(i,"org",v)} /></Field>
            <Field label="Period"><Input value={item.period} onChange={v=>upd(i,"period",v)} placeholder="Jun 2026 — Present" /></Field>
            <Field label="Current?">
              <label className="flex items-center gap-2 text-sm text-fg-muted cursor-pointer mt-1">
                <input type="checkbox" checked={!!item.current} onChange={e=>upd(i,"current",e.target.checked)} className="h-4 w-4" />
                Mark as current
              </label>
            </Field>
          </div>
          <Field label="Summary"><Textarea value={item.summary} onChange={v=>upd(i,"summary",v)} rows={3} /></Field>
        </SectionCard>
      ))}
      <AddButton onClick={() => setItems(p=>[...p,{org:"",role:"",period:"",summary:"",current:false}])} label="Add experience" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
