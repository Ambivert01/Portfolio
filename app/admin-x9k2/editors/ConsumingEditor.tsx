"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader, Select, StringListEditor } from "./shared";

type Book = { title: string; status: string; year: string };
type Consuming = { wishlist: string[]; books: Book[]; currentlyWorking: string };

function parse(src: string): Consuming {
  try {
    const wm = src.match(/wishlist:\s*(\[[\s\S]*?\])/);
    const bm = src.match(/books:\s*(\[[\s\S]*?\])/);
    const cm = src.match(/currentlyWorking:\s*"([^"]*)"/);
    return {
      wishlist: wm ? JSON.parse(wm[1].replace(/,(\s*[\]}])/g,"$1")) : [],
      books: bm ? JSON.parse(bm[1].replace(/,(\s*[\]}])/g,"$1")) : [],
      currentlyWorking: cm?.[1] ?? "",
    };
  } catch { return { wishlist:[], books:[], currentlyWorking:"" }; }
}

function serialize(d: Consuming): string {
  return `export const consuming = ${JSON.stringify(d, null, 2)};\n`;
}

export default function ConsumingEditor({ token }: { token: string }) {
  const [data, setData] = useState<Consuming>({ wishlist:[], books:[], currentlyWorking:"" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "consuming").then(src => { setData(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "consuming", serialize(data)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function updBook(i: number, key: keyof Book, val: string) {
    setData(p=>({ ...p, books: p.books.map((x,j)=>j===i?{...x,[key]:val}:x) }));
  }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Consuming" description="Books, wishlist, and current focus shown on the About page." />
      <SaveBar saving={saving} status={status} onSave={save} />

      <Field label="Currently working on">
        <Input value={data.currentlyWorking} onChange={v=>setData(p=>({...p,currentlyWorking:v}))} />
      </Field>

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Wishlist</p>
        <StringListEditor value={data.wishlist} onChange={v=>setData(p=>({...p,wishlist:v}))} placeholder="e.g. System Design deep dive" />
      </div>

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Books</p>
        {data.books.map((b, i) => (
          <SectionCard key={i} title={b.title || `Book ${i+1}`} onRemove={()=>setData(p=>({...p,books:p.books.filter((_,j)=>j!==i)}))}>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Title"><Input value={b.title} onChange={v=>updBook(i,"title",v)} /></Field>
              <Field label="Status"><Select value={b.status} onChange={v=>updBook(i,"status",v)} options={["reading","completed","want-to-read"]} /></Field>
              <Field label="Year"><Input value={b.year} onChange={v=>updBook(i,"year",v)} /></Field>
            </div>
          </SectionCard>
        ))}
        <AddButton onClick={()=>setData(p=>({...p,books:[...p.books,{title:"",status:"reading",year:""}]}))} label="Add book" />
      </div>

      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
