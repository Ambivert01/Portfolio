"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type P = { platform: string; handle: string; stat: string; url: string; visible?: boolean };

function parse(src: string): P[] {
  try {
    const m = src.match(/export const codingProfiles[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const codingProfiles[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: P[]): string {
  return `export type CodingProfile = { platform: string; handle: string; stat: string; url: string; visible?: boolean; };\n\nexport const codingProfiles: CodingProfile[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function CodingProfilesEditor({ token }: { token: string }) {
  const [items, setItems] = useState<P[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "codingProfiles").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "codingProfiles", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof P, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Coding Profiles" description="LeetCode, GitHub, Codeforces etc. shown on the Stack page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((p, i) => (
        <SectionCard key={i} title={p.platform || `Profile ${i+1}`}
          visible={p.visible}
          onToggleVisible={()=>setItems(x=>x.map((r,j)=>j===i?{...r,visible:r.visible===false?true:false}:r))}
          onRemove={()=>setItems(x=>x.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Platform"><Input value={p.platform} onChange={v=>upd(i,"platform",v)} /></Field>
            <Field label="Handle"><Input value={p.handle} onChange={v=>upd(i,"handle",v)} /></Field>
            <Field label="Stat"><Input value={p.stat} onChange={v=>upd(i,"stat",v)} placeholder="e.g. 300 problems" /></Field>
            <Field label="URL"><Input value={p.url} onChange={v=>upd(i,"url",v)} /></Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{platform:"",handle:"",stat:"",url:""}])} label="Add profile" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
