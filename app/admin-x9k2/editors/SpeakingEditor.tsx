"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader, Select, StringListEditor } from "./shared";

type Talk = { title: string; event: string; year: string; type: string; link: string; visible?: boolean };
type Style = { headline: string; traits: string[]; note: string };

function parse(src: string): { talks: Talk[]; style: Style } {
  try {
    const tm = src.match(/export const talks[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const talks[^=]*=\s*(\[[\s\S]*\])/);
    const sm = src.match(/export const speakingStyle\s*=\s*(\{[\s\S]*?\});\s*\nexport/);
    const talks = tm ? JSON.parse(tm[1].replace(/,(\s*[\]}])/g,"$1")) : [];
    const style = sm ? JSON.parse(sm[1].replace(/,(\s*[\]}])/g,"$1")) : { headline:"",traits:[],note:"" };
    return { talks, style };
  } catch { return { talks:[], style:{headline:"",traits:[],note:""} }; }
}

function serialize(talks: Talk[], style: Style): string {
  return `export type Talk = { title: string; event: string; year: string; type: "talk"|"workshop"|"panel"|"anchoring"; link: string; visible?: boolean; };\n\nexport const speakingStyle = ${JSON.stringify(style, null, 2)};\n\nexport const talks: Talk[] = ${JSON.stringify(talks, null, 2)};\n`;
}

export default function SpeakingEditor({ token }: { token: string }) {
  const [talks, setTalks] = useState<Talk[]>([]);
  const [style, setStyle] = useState<Style>({ headline:"",traits:[],note:"" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "speaking").then(src => { const d=parse(src); setTalks(d.talks); setStyle(d.style); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "speaking", serialize(talks, style)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof Talk, val: string) { setTalks(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Speaking" description="Speaking style card + talks list on the Experience page." />
      <SaveBar saving={saving} status={status} onSave={save} />

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Speaking Style</p>
        <Field label="Headline"><Input value={style.headline} onChange={v=>setStyle(p=>({...p,headline:v}))} /></Field>
        <Field label="Traits"><StringListEditor value={style.traits} onChange={v=>setStyle(p=>({...p,traits:v}))} placeholder="Trait..." /></Field>
        <Field label="Note"><Textarea value={style.note} onChange={v=>setStyle(p=>({...p,note:v}))} rows={2} /></Field>
      </div>

      <p className="font-mono text-xs uppercase tracking-widest text-accent">Talks</p>
      {talks.map((t, i) => (
        <SectionCard key={i} title={t.title || `Talk ${i+1}`}
          visible={t.visible}
          onToggleVisible={()=>setTalks(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setTalks(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Title"><Input value={t.title} onChange={v=>upd(i,"title",v)} /></Field>
            <Field label="Event"><Input value={t.event} onChange={v=>upd(i,"event",v)} /></Field>
            <Field label="Year"><Input value={t.year} onChange={v=>upd(i,"year",v)} /></Field>
            <Field label="Type"><Select value={t.type} onChange={v=>upd(i,"type",v)} options={["talk","workshop","panel","anchoring"]} /></Field>
            <Field label="Link"><Input value={t.link} onChange={v=>upd(i,"link",v)} /></Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setTalks(p=>[...p,{title:"",event:"",year:"",type:"talk",link:""}])} label="Add talk" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
