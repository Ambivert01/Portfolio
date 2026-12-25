"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type Achievement = { title: string; org: string; year: string; description: string; image?: string; visible?: boolean };
type Now = { building: string; learning: string; location: string; position: string; updatedAt: string };

function parse(src: string): { items: Achievement[]; now: Now } {
  try {
    const am = src.match(/export const achievements[^=]*=\s*(\[[\s\S]*?\]);\s*\nexport/);
    const nm = src.match(/export const now\s*=\s*(\{[\s\S]*?\});\s*$/m);
    const items = am ? JSON.parse(am[1].replace(/,(\s*[\]}])/g,"$1")) : [];
    const now = nm ? JSON.parse(nm[1].replace(/,(\s*[\]}])/g,"$1")) : { building:"",learning:"",location:"",position:"",updatedAt:"" };
    return { items, now };
  } catch { return { items:[], now:{building:"",learning:"",location:"",position:"",updatedAt:""} }; }
}

function serialize(items: Achievement[], now: Now): string {
  return `export type Achievement = {
  title: string; org: string; year: string; description: string; image?: string; visible?: boolean;
};\n\nexport const achievements: Achievement[] = ${JSON.stringify(items, null, 2)};\n\nexport const now = ${JSON.stringify(now, null, 2)};\n`;
}

export default function AchievementsEditor({ token }: { token: string }) {
  const [items, setItems] = useState<Achievement[]>([]);
  const [now, setNow] = useState<Now>({ building:"",learning:"",location:"",position:"",updatedAt:"" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "achievements").then(src => { const d=parse(src); setItems(d.items); setNow(d.now); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "achievements", serialize(items, now)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof Achievement, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }
  function updNow(key: keyof Now, val: string) { setNow(p=>({...p,[key]:val})); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Achievements" description="Awards, hackathons, recognitions. Also controls the NOW strip on the homepage." />
      <SaveBar saving={saving} status={status} onSave={save} />

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">NOW strip (homepage)</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Building"><Input value={now.building} onChange={v=>updNow("building",v)} /></Field>
          <Field label="Learning"><Input value={now.learning} onChange={v=>updNow("learning",v)} /></Field>
          <Field label="Location"><Input value={now.location} onChange={v=>updNow("location",v)} /></Field>
          <Field label="Position"><Input value={now.position} onChange={v=>updNow("position",v)} /></Field>
          <Field label="Updated At"><Input value={now.updatedAt} onChange={v=>updNow("updatedAt",v)} placeholder="2026-07" /></Field>
        </div>
      </div>

      <p className="font-mono text-xs uppercase tracking-widest text-accent">Achievements</p>
      {items.map((a, i) => (
        <SectionCard key={i} title={a.title || `Item ${i+1}`}
          visible={a.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Title"><Input value={a.title} onChange={v=>upd(i,"title",v)} /></Field>
            <Field label="Organisation"><Input value={a.org} onChange={v=>upd(i,"org",v)} /></Field>
            <Field label="Year"><Input value={a.year} onChange={v=>upd(i,"year",v)} placeholder="Jun 2026" /></Field>
            <Field label="Image path"><Input value={a.image??""} onChange={v=>upd(i,"image",v)} placeholder="/certs/filename.png" /></Field>
          </div>
          <Field label="Description"><Textarea value={a.description} onChange={v=>upd(i,"description",v)} rows={2} /></Field>
          {a.image && <img src={a.image} alt="" className="h-24 w-auto rounded border border-border object-contain" />}
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{title:"",org:"",year:"",description:""}])} label="Add achievement" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
