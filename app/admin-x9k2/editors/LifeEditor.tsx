"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader, StringListEditor } from "./shared";

type KV = { category: string; value: string };
type Life = {
  values: string[];
  quote: { text: string; author: string };
  hobbies: string[];
  favorites: KV[];
  setup: KV[];
};

function parse(src: string): Life {
  try {
    const vm = src.match(/values:\s*(\[[\s\S]*?\]),/);
    const hm = src.match(/hobbies:\s*(\[[\s\S]*?\]),/);
    const qm = src.match(/quote:\s*(\{[\s\S]*?\}),/);
    const fm = src.match(/favorites:\s*(\[[\s\S]*?\]),/);
    const sm = src.match(/setup:\s*(\[[\s\S]*?\]),?\s*\}/);
    const clean = (s: string) => s.replace(/,(\s*[\]}])/g,"$1");
    return {
      values: vm ? JSON.parse(clean(vm[1])) : [],
      hobbies: hm ? JSON.parse(clean(hm[1])) : [],
      quote: qm ? JSON.parse(clean(qm[1])) : { text:"", author:"" },
      favorites: fm ? JSON.parse(clean(fm[1])) : [],
      setup: sm ? JSON.parse(clean(sm[1])) : [],
    };
  } catch { return { values:[], quote:{text:"",author:""}, hobbies:[], favorites:[], setup:[] }; }
}

function serialize(d: Life): string {
  return `export const life = ${JSON.stringify(d, null, 2)};\n`;
}

export default function LifeEditor({ token }: { token: string }) {
  const [data, setData] = useState<Life>({ values:[], quote:{text:"",author:""}, hobbies:[], favorites:[], setup:[] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "life").then(src => { setData(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "life", serialize(data)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function updKV(field: "favorites"|"setup", i: number, key: keyof KV, val: string) {
    setData(p=>({ ...p, [field]: p[field].map((x,j)=>j===i?{...x,[key]:val}:x) }));
  }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Life" description="Values, hobbies, quote, favorites, and setup shown on the About page." />
      <SaveBar saving={saving} status={status} onSave={save} />

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Values</p>
        <StringListEditor value={data.values} onChange={v=>setData(p=>({...p,values:v}))} placeholder="e.g. Depth over surface" />
      </div>

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Hobbies</p>
        <StringListEditor value={data.hobbies} onChange={v=>setData(p=>({...p,hobbies:v}))} placeholder="e.g. Chess" />
      </div>

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Guiding Quote</p>
        <Field label="Quote text"><Input value={data.quote.text} onChange={v=>setData(p=>({...p,quote:{...p.quote,text:v}}))} /></Field>
        <Field label="Author"><Input value={data.quote.author} onChange={v=>setData(p=>({...p,quote:{...p.quote,author:v}}))} /></Field>
      </div>

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Favorites</p>
        {data.favorites.map((f, i) => (
          <SectionCard key={i} title={f.category || `Item ${i+1}`} onRemove={()=>setData(p=>({...p,favorites:p.favorites.filter((_,j)=>j!==i)}))}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category"><Input value={f.category} onChange={v=>updKV("favorites",i,"category",v)} /></Field>
              <Field label="Value"><Input value={f.value} onChange={v=>updKV("favorites",i,"value",v)} /></Field>
            </div>
          </SectionCard>
        ))}
        <AddButton onClick={()=>setData(p=>({...p,favorites:[...p.favorites,{category:"",value:""}]}))} label="Add favorite" />
      </div>

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Setup</p>
        {data.setup.map((s, i) => (
          <SectionCard key={i} title={s.category || `Item ${i+1}`} onRemove={()=>setData(p=>({...p,setup:p.setup.filter((_,j)=>j!==i)}))}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category"><Input value={s.category} onChange={v=>updKV("setup",i,"category",v)} /></Field>
              <Field label="Value"><Input value={s.value} onChange={v=>updKV("setup",i,"value",v)} /></Field>
            </div>
          </SectionCard>
        ))}
        <AddButton onClick={()=>setData(p=>({...p,setup:[...p.setup,{category:"",value:""}]}))} label="Add setup item" />
      </div>

      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
