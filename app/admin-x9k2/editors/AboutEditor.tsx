"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Textarea, EditorHeader, Loader } from "./shared";

type About = { mission: string; philosophy: string; story: string };

function parse(src: string): About {
  const get = (key: string) => {
    const m = src.match(new RegExp(`${key}:\\s*"([^"]*)"`, "s"));
    if (m) return m[1];
    const m2 = src.match(new RegExp(`${key}:\\s*\`([^]*?)\``, "s"));
    return m2?.[1] ?? "";
  };
  return { mission: get("mission"), philosophy: get("philosophy"), story: get("story") };
}

function serialize(a: About): string {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\${/g, "\\${");
  return `export const about = {
  mission: "${a.mission.replace(/"/g, '\\"')}",
  philosophy:
    "${a.philosophy.replace(/"/g, '\\"')}",
  story:
    "${a.story.replace(/"/g, '\\"')}",
};\n`;
}

export default function AboutEditor({ token }: { token: string }) {
  const [data, setData] = useState<About | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "about").then(src => { setData(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    if (!data) return;
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "about", serialize(data)); setStatus("saved"); setTimeout(() => setStatus("idle"), 2500); }
    catch { setStatus("error"); }
    finally { setSaving(false); }
  }

  if (loading || !data) return <Loader />;

  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="About" description="Mission, philosophy, and personal story shown on the About page." />
      <SaveBar saving={saving} status={status} onSave={save} />
      <Field label="Mission">
        <Textarea value={data.mission} onChange={v => setData(p => p ? { ...p, mission: v } : p)} rows={3} />
      </Field>
      <Field label="Philosophy">
        <Textarea value={data.philosophy} onChange={v => setData(p => p ? { ...p, philosophy: v } : p)} rows={3} />
      </Field>
      <Field label="Story">
        <Textarea value={data.story} onChange={v => setData(p => p ? { ...p, story: v } : p)} rows={8} />
      </Field>
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
