"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type Cert = { name: string; issuer: string; year: string; image?: string; visible?: boolean };

function parse(src: string): Cert[] {
  try {
    const m = src.match(/export const certifications[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const certifications[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: Cert[]): string {
  return `export type Certification = { name: string; issuer: string; year: string; image?: string; visible?: boolean; };\n\nexport const certifications: Certification[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function CertificationsEditor({ token }: { token: string }) {
  const [items, setItems] = useState<Cert[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "certifications").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "certifications", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof Cert, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Certifications" description="Certificates shown on the Experience page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((c, i) => (
        <SectionCard key={i} title={c.name || `Cert ${i+1}`}
          visible={c.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Name"><Input value={c.name} onChange={v=>upd(i,"name",v)} /></Field>
            <Field label="Issuer"><Input value={c.issuer} onChange={v=>upd(i,"issuer",v)} /></Field>
            <Field label="Year"><Input value={c.year} onChange={v=>upd(i,"year",v)} /></Field>
            <Field label="Image path"><Input value={c.image??""} onChange={v=>upd(i,"image",v)} placeholder="/certs/filename.png" /></Field>
          </div>
          {c.image && <img src={c.image} alt="" className="h-20 w-auto rounded border border-border object-contain" />}
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{name:"",issuer:"",year:""}])} label="Add certification" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
