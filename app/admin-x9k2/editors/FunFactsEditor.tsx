"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, EditorHeader, Loader, StringListEditor, extractExport } from "./shared";

function parse(src: string): string[] {
  return extractExport<string[]>(src, "funFacts") ?? [];
}

function serialize(items: string[]): string {
  return `export const funFacts: string[] = ${JSON.stringify(items, null, 2)};\n`;
}

export default function FunFactsEditor({ token }: { token: string }) {
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "funfacts").then(src => { setItems(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "funfacts", serialize(items)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  if (loading) return <Loader />;
  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Fun Facts" description="Fun facts shown on the About page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      <StringListEditor value={items} onChange={setItems} placeholder="Enter a fun fact..." />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
