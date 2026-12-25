"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, EditorHeader, Loader } from "./shared";

type SiteConfig = {
  name: string; role: string; tagline: string; description: string;
  url: string; email: string; phone: string; location: string; bookingUrl: string;
  social: { github: string; linkedin: string; twitter: string; devto: string; instagram: string };
  resumeUrl: string; availability: string;
};

function parse(src: string): SiteConfig {
  const get = (key: string) => { const m = src.match(new RegExp(`${key}:\\s*"([^"]*)"`, "s")); return m?.[1] ?? ""; };
  return {
    name: get("name"), role: get("role"), tagline: get("tagline"),
    description: get("description"), url: get("url"), email: get("email"),
    phone: get("phone"), location: get("location"), bookingUrl: get("bookingUrl"),
    social: {
      github: get("github"), linkedin: get("linkedin"), twitter: get("twitter"),
      devto: get("devto"), instagram: get("instagram"),
    },
    resumeUrl: get("resumeUrl"), availability: get("availability"),
  };
}

function serialize(c: SiteConfig): string {
  return `export const siteConfig = {
  name: "${c.name}",
  role: "${c.role}",
  tagline: "${c.tagline}",
  description:
    "${c.description}",
  url: "${c.url}",
  email: "${c.email}",
  phone: "${c.phone}",
  location: "${c.location}",
  bookingUrl: "${c.bookingUrl}",
  social: {
    github: "${c.social.github}",
    linkedin: "${c.social.linkedin}",
    twitter: "${c.social.twitter}",
    devto: "${c.social.devto}",
    instagram: "${c.social.instagram}",
  },
  resumeUrl: "${c.resumeUrl}",
  availability: "${c.availability}",
};\n`;
}

export default function SiteConfigEditor({ token }: { token: string }) {
  const [cfg, setCfg] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");

  useEffect(() => {
    fetchContent(token, "site-config").then(src => { setCfg(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    if (!cfg) return;
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "site-config", serialize(cfg)); setStatus("saved"); setTimeout(() => setStatus("idle"), 2500); }
    catch { setStatus("error"); }
    finally { setSaving(false); }
  }

  function set(key: keyof SiteConfig, val: string) { setCfg(p => p ? { ...p, [key]: val } : p); }
  function setSocial(key: keyof SiteConfig["social"], val: string) {
    setCfg(p => p ? { ...p, social: { ...p.social, [key]: val } } : p);
  }

  if (loading || !cfg) return <Loader />;

  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <EditorHeader title="Site Config" description="Global identity — name, role, tagline, contact, social links." />
      <SaveBar saving={saving} status={status} onSave={save} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name"><Input value={cfg.name} onChange={v => set("name", v)} placeholder="Parth Prajapati" /></Field>
        <Field label="Role"><Input value={cfg.role} onChange={v => set("role", v)} placeholder="AI / Full Stack Developer" /></Field>
      </div>

      <Field label="Tagline"><Input value={cfg.tagline} onChange={v => set("tagline", v)} /></Field>
      <Field label="Description"><Textarea value={cfg.description} onChange={v => set("description", v)} rows={3} /></Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Site URL"><Input value={cfg.url} onChange={v => set("url", v)} placeholder="https://..." /></Field>
        <Field label="Email"><Input value={cfg.email} onChange={v => set("email", v)} type="email" /></Field>
        <Field label="Phone"><Input value={cfg.phone} onChange={v => set("phone", v)} /></Field>
        <Field label="Location"><Input value={cfg.location} onChange={v => set("location", v)} /></Field>
        <Field label="Booking URL"><Input value={cfg.bookingUrl} onChange={v => set("bookingUrl", v)} /></Field>
        <Field label="Resume URL"><Input value={cfg.resumeUrl} onChange={v => set("resumeUrl", v)} /></Field>
      </div>

      <Field label="Availability"><Input value={cfg.availability} onChange={v => set("availability", v)} /></Field>

      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Social Links</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="GitHub"><Input value={cfg.social.github} onChange={v => setSocial("github", v)} /></Field>
          <Field label="LinkedIn"><Input value={cfg.social.linkedin} onChange={v => setSocial("linkedin", v)} /></Field>
          <Field label="Twitter / X"><Input value={cfg.social.twitter} onChange={v => setSocial("twitter", v)} /></Field>
          <Field label="Dev.to"><Input value={cfg.social.devto} onChange={v => setSocial("devto", v)} /></Field>
          <Field label="Instagram"><Input value={cfg.social.instagram} onChange={v => setSocial("instagram", v)} /></Field>
        </div>
      </div>

      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
