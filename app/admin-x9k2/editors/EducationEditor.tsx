"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader } from "./shared";

type Edu = { institution: string; degree: string; period: string; score?: string; notes?: string };
type Score = { test: string; score: string; year: string };

function parse(src: string): { edu: Edu[]; scores: Score[] } {
  try {
    const em = src.match(/export const education[^=]*=\s*(\[[\s\S]*?\]);/);
    const sm = src.match(/export const testScores[^=]*=\s*(\[[\s\S]*?\]);/);
    const edu = em ? JSON.parse(em[1].replace(/,(\s*[\]}])/g,"$1")) : [];
    const scores = sm ? JSON.parse(sm[1].replace(/,(\s*[\]}])/g,"$1")) : [];
    return { edu, scores };
  } catch { return { edu: [], scores: [] }; }
}

function serialize(edu: Edu[], scores: Score[]): string {
  return `export type EducationItem = {
  institution: string; degree: string; period: string; score?: string; notes?: string;
};\n\nexport const education: EducationItem[] = ${JSON.stringify(edu, null, 2)};\n\nexport type TestScore = { test: string; score: string; year: string; };\n\nexport const testScores: TestScore[] = ${JSON.stringify(scores, null, 2)};\n`;
}

export default function EducationEditor({ token }: { token: string }) {
  const [edu, setEdu] = useState<Edu[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "education").then(src => { const d = parse(src); setEdu(d.edu); setScores(d.scores); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "education", serialize(edu, scores)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function updEdu(i: number, key: keyof Edu, val: string) { setEdu(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }
  function updScore(i: number, key: keyof Score, val: string) { setScores(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Education" description="Degrees, institutions, scores, and test scores." />
      <SaveBar saving={saving} status={status} onSave={save} />

      <p className="font-mono text-xs uppercase tracking-widest text-accent">Degrees</p>
      {edu.map((e, i) => (
        <SectionCard key={i} title={e.institution || `Item ${i+1}`} onRemove={()=>setEdu(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Institution"><Input value={e.institution} onChange={v=>updEdu(i,"institution",v)} /></Field>
            <Field label="Degree"><Input value={e.degree} onChange={v=>updEdu(i,"degree",v)} /></Field>
            <Field label="Period"><Input value={e.period} onChange={v=>updEdu(i,"period",v)} placeholder="2023 - 2027" /></Field>
            <Field label="Score / CGPA"><Input value={e.score??""} onChange={v=>updEdu(i,"score",v)} /></Field>
          </div>
          <Field label="Notes"><Textarea value={e.notes??""} onChange={v=>updEdu(i,"notes",v)} rows={2} /></Field>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setEdu(p=>[...p,{institution:"",degree:"",period:""}])} label="Add degree" />

      <p className="font-mono text-xs uppercase tracking-widest text-accent mt-4">Test Scores</p>
      {scores.map((s, i) => (
        <SectionCard key={i} title={s.test || `Score ${i+1}`} onRemove={()=>setScores(p=>p.filter((_,j)=>j!==i))}>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Test"><Input value={s.test} onChange={v=>updScore(i,"test",v)} /></Field>
            <Field label="Score"><Input value={s.score} onChange={v=>updScore(i,"score",v)} /></Field>
            <Field label="Year"><Input value={s.year} onChange={v=>updScore(i,"year",v)} /></Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={()=>setScores(p=>[...p,{test:"",score:"",year:""}])} label="Add test score" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
