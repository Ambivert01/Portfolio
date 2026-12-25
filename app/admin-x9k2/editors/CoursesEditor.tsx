"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, SectionCard, AddButton, EditorHeader, Loader, Select } from "./shared";

type C = { name: string; instructor: string; platform: string; status: string; visible?: boolean };

function parse(src: string): C[] {
  try {
    const m = src.match(/export const courses[^=]*=\s*(\[[\s\S]*?\]);?\s*$/m)
      ?? src.match(/export const courses[^=]*=\s*(\[[\s\S]*\])/);
    if (!m) return [];
    return JSON.parse(m[1].replace(/,(\s*[\]}])/g,"$1"));
  } catch { return []; }
}

function serialize(items: C[]): string {
  return `export type Course = { name: string; instructor: string; platform: string; status: "completed"|"ongoing"; visible?: boolean; };\n\nexport const courses: Course[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function CoursesEditor({ token }: { token: string }) {
  const [items, setItems] = useState<C[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "courses").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "courses", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function upd(i: number, key: keyof C, val: string) { setItems(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Courses" description="Courses and learning shown on the Stack page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      {items.map((c, i) => (
        <SectionCard key={i} title={c.name || `Course ${i+1}`}
          visible={c.visible}
          onToggleVisible={()=>setItems(p=>p.map((x,j)=>j===i?{...x,visible:x.visible===false?true:false}:x))}
          onRemove={()=>setItems(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Course name"><Input value={c.name} onChange={v=>upd(i,"name",v)} /></Field>
            <Field label="Instructor"><Input value={c.instructor} onChange={v=>upd(i,"instructor",v)} /></Field>
            <Field label="Platform"><Input value={c.platform} onChange={v=>upd(i,"platform",v)} /></Field>
            <Field label="Status"><Select value={c.status} onChange={v=>upd(i,"status",v)} options={["completed","ongoing"]} /></Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setItems(p=>[...p,{name:"",instructor:"",platform:"",status:"completed"}])} label="Add course" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
