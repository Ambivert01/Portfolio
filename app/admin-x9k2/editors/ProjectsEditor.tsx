"use client";
import { useState, useEffect } from "react";
import { fetchContent, saveContent, SaveBar, Field, Input, Textarea, SectionCard, AddButton, EditorHeader, Loader, Select, StringListEditor } from "./shared";

type Metric = { label: string; value: string };
type Screenshot = { url: string; caption?: string };
type UserRole = { role: string; description: string };
type UseCase = { id: string; title: string; who: string; trigger: string; steps?: string[]; before?: string; after?: string };
type BVA = { aspect: string; before: string; after: string };
type Arch = { title?: string; mermaid: string };
type Docs = {
  problemStatement?: string; existingProblems?: string[]; whyThisProject?: string;
  objectives?: string[]; solution?: string; features?: string[];
  userRoles?: UserRole[]; useCases?: UseCase[]; workflow?: string[];
  businessFlow?: string[]; beforeVsAfter?: BVA[]; screenshots?: Screenshot[];
  futureScope?: string[]; limitations?: string[]; conclusion?: string;
  architectures?: Arch[];
};
type Project = {
  slug: string; name: string; status: string; oneLiner: string; problem: string;
  stack: string[]; metrics: Metric[]; github?: string; liveUrl?: string;
  pdfUrl?: string; videoUrl?: string; heroImage?: string; gallery?: string[];
  featured: boolean; visible?: boolean; docs?: Docs;
};

function parse(src: string): Project[] {
  try {
    const start = src.indexOf("export const projects");
    const arrStart = src.indexOf("[", start);
    if (arrStart === -1) return [];
    let depth = 0, i = arrStart, inStr = false, strChar = "", inTemplate = false;
    for (; i < src.length; i++) {
      const c = src[i];
      if (inTemplate) { if (c === '`' && src[i-1] !== '\\') inTemplate = false; continue; }
      if (inStr) { if (c === strChar && src[i-1] !== '\\') inStr = false; continue; }
      if (c === '`') { inTemplate = true; continue; }
      if (c === '"' || c === "'") { inStr = true; strChar = c; continue; }
      if (c === '[' || c === '{') depth++;
      if (c === ']' || c === '}') { depth--; if (depth === 0) break; }
    }
    const literal = src.slice(arrStart, i + 1);
    // eslint-disable-next-line no-new-func
    return new Function(`"use strict"; return (${literal})`)() as Project[];
  } catch { return []; }
}

function serialize(items: Project[]): string {
  return `export type UseCase = { id: string; title: string; who: string; trigger: string; steps?: string[]; before?: string; after?: string; };\nexport type ProjectDoc = { problemStatement?: string; existingProblems?: string[]; whyThisProject?: string; objectives?: string[]; solution?: string; features?: string[]; userRoles?: { role: string; description: string }[]; useCases?: UseCase[]; workflow?: string[]; businessFlow?: string[]; beforeVsAfter?: { aspect: string; before: string; after: string }[]; screenshots?: { url: string; caption?: string }[]; futureScope?: string[]; limitations?: string[]; conclusion?: string; architectures?: { title?: string; mermaid: string }[]; architecture?: string; };\nexport type Project = { slug: string; name: string; status: "active"|"shipped"|"beta"|"archived"; oneLiner: string; problem: string; stack: string[]; metrics: { label: string; value: string }[]; github?: string; liveUrl?: string; pdfUrl?: string; videoUrl?: string; heroImage?: string; gallery?: string[]; featured: boolean; visible?: boolean; docs?: ProjectDoc; };\n\nexport const projects: Project[] = ${JSON.stringify(items, null, 2)};\n`;
}

const blankProject = (): Project => ({
  slug: "", name: "", status: "active", oneLiner: "", problem: "",
  stack: [], metrics: [], featured: false, visible: true,
  docs: { problemStatement:"", existingProblems:[], whyThisProject:"", objectives:[], solution:"", features:[], userRoles:[], useCases:[], workflow:[], businessFlow:[], beforeVsAfter:[], screenshots:[], futureScope:[], limitations:[], conclusion:"", architectures:[] }
});

export default function ProjectsEditor({ token }: { token: string }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle"|"saved"|"error">("idle");
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [openSection, setOpenSection] = useState<string>("basic");

  useEffect(() => {
    fetchContent(token, "projects").then(src => { setProjects(parse(src)); setLoading(false); });
  }, [token]);

  async function save() {
    setSaving(true); setStatus("idle");
    try { await saveContent(token, "projects", serialize(projects)); setStatus("saved"); setTimeout(()=>setStatus("idle"),2500); }
    catch { setStatus("error"); } finally { setSaving(false); }
  }

  function updP(i: number, key: keyof Project, val: unknown) { setProjects(p=>p.map((x,j)=>j===i?{...x,[key]:val}:x)); }
  function updD(i: number, key: keyof Docs, val: unknown) {
    setProjects(p=>p.map((x,j)=>j===i?{...x,docs:{...x.docs,[key]:val}}:x));
  }

  if (loading) return <Loader />;

  const DOC_SECTIONS = [
    "basic","stack","metrics","links",
    "problemStatement","existingProblems","whyThisProject","objectives","solution",
    "features","userRoles","useCases","workflow","businessFlow",
    "beforeVsAfter","screenshots","futureScope","limitations","conclusion","architectures"
  ];

  return (
    <div className="max-w-3xl flex flex-col gap-5">
      <EditorHeader title="Projects" description="All projects — every field including full docs, use cases, architecture diagrams." />
      <SaveBar saving={saving} status={status} onSave={save} />

      {/* Project list */}
      <div className="flex flex-col gap-3">
        {projects.map((p, i) => (
          <div key={i} className="rounded-xl border border-border bg-bg-elevated overflow-hidden">
            {/* Header row */}
            <button
              onClick={() => setOpenIdx(openIdx === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-bg-inset/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className={`h-2 w-2 rounded-full ${p.status==="active"?"bg-signal-green":p.status==="beta"?"bg-signal-amber":"bg-fg-subtle"}`} />
                <span className="font-medium text-fg">{p.name || `Project ${i+1}`}</span>
                <span className="font-mono text-xs text-fg-subtle">{p.slug}</span>
                {p.featured && <span className="text-xs text-accent">★ featured</span>}
                {p.visible === false && <span className="text-xs text-fg-subtle line-through opacity-50">hidden</span>}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={e=>{e.stopPropagation();updP(i,"visible",p.visible===false?true:false);}}
                  title={p.visible===false?"Show publicly":"Hide from public"}
                  className={`text-xs px-2 py-0.5 rounded border transition-colors ${p.visible===false?"border-fg-subtle text-fg-subtle hover:border-accent hover:text-accent":"border-signal-green text-signal-green hover:border-red-400 hover:text-red-400"}`}
                >
                  {p.visible===false?"👁 hidden":"👁 visible"}
                </button>
                <button onClick={e=>{e.stopPropagation();setProjects(x=>x.filter((_,j)=>j!==i));}} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                <span className="text-fg-subtle">{openIdx===i?"▲":"▼"}</span>
              </div>
            </button>

            {openIdx === i && (
              <div className="border-t border-border">
                {/* Sub-section tabs */}
                <div className="flex flex-wrap gap-1 px-4 py-3 border-b border-border bg-bg-inset/30">
                  {DOC_SECTIONS.map(s => (
                    <button key={s} onClick={()=>setOpenSection(s)}
                      className={`px-2 py-1 rounded text-xs font-mono transition-colors ${openSection===s?"bg-accent text-white":"text-fg-muted hover:text-fg hover:bg-bg-inset"}`}>
                      {s}
                    </button>
                  ))}
                </div>

                <div className="p-5 flex flex-col gap-4">
                  {/* BASIC */}
                  {openSection==="basic" && <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Name"><Input value={p.name} onChange={v=>updP(i,"name",v)} /></Field>
                      <Field label="Slug"><Input value={p.slug} onChange={v=>updP(i,"slug",v)} placeholder="my-project" /></Field>
                      <Field label="Status"><Select value={p.status} onChange={v=>updP(i,"status",v)} options={["active","beta","shipped","archived"]} /></Field>
                      <Field label="Featured">
                        <label className="flex items-center gap-2 text-sm text-fg-muted cursor-pointer mt-1">
                          <input type="checkbox" checked={p.featured} onChange={e=>updP(i,"featured",e.target.checked)} className="h-4 w-4" />
                          Show in featured work
                        </label>
                      </Field>
                    </div>
                    <Field label="One-liner"><Input value={p.oneLiner} onChange={v=>updP(i,"oneLiner",v)} /></Field>
                    <Field label="Problem (card summary)"><Textarea value={p.problem} onChange={v=>updP(i,"problem",v)} rows={3} /></Field>
                  </>}

                  {/* STACK */}
                  {openSection==="stack" && <>
                    <Field label="Tech stack (one per row)">
                      <StringListEditor value={p.stack} onChange={v=>updP(i,"stack",v)} placeholder="e.g. Next.js" />
                    </Field>
                  </>}

                  {/* METRICS */}
                  {openSection==="metrics" && <>
                    <p className="font-mono text-xs text-fg-subtle">Metrics shown as stat blocks on the project card.</p>
                    {(p.metrics||[]).map((m,mi)=>(
                      <SectionCard key={mi} title={m.label||`Metric ${mi+1}`} onRemove={()=>updP(i,"metrics",(p.metrics||[]).filter((_,j)=>j!==mi))}>
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="Label"><Input value={m.label} onChange={v=>updP(i,"metrics",(p.metrics||[]).map((x,j)=>j===mi?{...x,label:v}:x))} /></Field>
                          <Field label="Value"><Input value={m.value} onChange={v=>updP(i,"metrics",(p.metrics||[]).map((x,j)=>j===mi?{...x,value:v}:x))} /></Field>
                        </div>
                      </SectionCard>
                    ))}
                    <AddButton onClick={()=>updP(i,"metrics",[...(p.metrics||[]),{label:"",value:""}])} label="Add metric" />
                  </>}

                  {/* LINKS */}
                  {openSection==="links" && <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="GitHub URL"><Input value={p.github??""} onChange={v=>updP(i,"github",v)} /></Field>
                      <Field label="Live URL"><Input value={p.liveUrl??""} onChange={v=>updP(i,"liveUrl",v)} /></Field>
                      <Field label="PDF URL"><Input value={p.pdfUrl??""} onChange={v=>updP(i,"pdfUrl",v)} placeholder="/ProjectName/file.pdf" /></Field>
                      <Field label="Video URL"><Input value={p.videoUrl??""} onChange={v=>updP(i,"videoUrl",v)} /></Field>
                      <Field label="Hero Image"><Input value={p.heroImage??""} onChange={v=>updP(i,"heroImage",v)} /></Field>
                    </div>
                  </>}

                  {/* DOCS SIMPLE TEXT FIELDS */}
                  {openSection==="problemStatement" && <Field label="Problem Statement"><Textarea value={p.docs?.problemStatement??""} onChange={v=>updD(i,"problemStatement",v)} rows={6} /></Field>}
                  {openSection==="whyThisProject" && <Field label="Why This Project"><Textarea value={p.docs?.whyThisProject??""} onChange={v=>updD(i,"whyThisProject",v)} rows={6} /></Field>}
                  {openSection==="solution" && <Field label="Solution"><Textarea value={p.docs?.solution??""} onChange={v=>updD(i,"solution",v)} rows={6} /></Field>}
                  {openSection==="conclusion" && <Field label="Conclusion"><Textarea value={p.docs?.conclusion??""} onChange={v=>updD(i,"conclusion",v)} rows={6} /></Field>}

                  {/* DOCS STRING ARRAYS */}
                  {openSection==="existingProblems" && <Field label="Existing Problems (one per row)"><StringListEditor value={p.docs?.existingProblems??[]} onChange={v=>updD(i,"existingProblems",v)} placeholder="Problem..." /></Field>}
                  {openSection==="objectives" && <Field label="Objectives (one per row)"><StringListEditor value={p.docs?.objectives??[]} onChange={v=>updD(i,"objectives",v)} placeholder="Objective..." /></Field>}
                  {openSection==="features" && <Field label="Features (one per row)"><StringListEditor value={p.docs?.features??[]} onChange={v=>updD(i,"features",v)} placeholder="Feature..." /></Field>}
                  {openSection==="workflow" && <Field label="Workflow steps (one per row)"><StringListEditor value={p.docs?.workflow??[]} onChange={v=>updD(i,"workflow",v)} placeholder="Step..." /></Field>}
                  {openSection==="businessFlow" && <Field label="Business Flow steps (one per row)"><StringListEditor value={p.docs?.businessFlow??[]} onChange={v=>updD(i,"businessFlow",v)} placeholder="Step..." /></Field>}
                  {openSection==="futureScope" && <Field label="Future Scope (one per row)"><StringListEditor value={p.docs?.futureScope??[]} onChange={v=>updD(i,"futureScope",v)} placeholder="Future item..." /></Field>}
                  {openSection==="limitations" && <Field label="Limitations (one per row)"><StringListEditor value={p.docs?.limitations??[]} onChange={v=>updD(i,"limitations",v)} placeholder="Limitation..." /></Field>}

                  {/* USER ROLES */}
                  {openSection==="userRoles" && <>
                    {(p.docs?.userRoles??[]).map((r,ri)=>(
                      <SectionCard key={ri} title={r.role||`Role ${ri+1}`} onRemove={()=>updD(i,"userRoles",(p.docs?.userRoles??[]).filter((_,j)=>j!==ri))}>
                        <Field label="Role"><Input value={r.role} onChange={v=>updD(i,"userRoles",(p.docs?.userRoles??[]).map((x,j)=>j===ri?{...x,role:v}:x))} /></Field>
                        <Field label="Description"><Textarea value={r.description} onChange={v=>updD(i,"userRoles",(p.docs?.userRoles??[]).map((x,j)=>j===ri?{...x,description:v}:x))} rows={2} /></Field>
                      </SectionCard>
                    ))}
                    <AddButton onClick={()=>updD(i,"userRoles",[...(p.docs?.userRoles??[]),{role:"",description:""}])} label="Add role" />
                  </>}

                  {/* USE CASES */}
                  {openSection==="useCases" && <>
                    {(p.docs?.useCases??[]).map((uc,ui)=>(
                      <SectionCard key={ui} title={`${uc.id} — ${uc.title||"Use Case"}`} onRemove={()=>updD(i,"useCases",(p.docs?.useCases??[]).filter((_,j)=>j!==ui))}>
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="ID"><Input value={uc.id} onChange={v=>updD(i,"useCases",(p.docs?.useCases??[]).map((x,j)=>j===ui?{...x,id:v}:x))} placeholder="UC-01" /></Field>
                          <Field label="Title"><Input value={uc.title} onChange={v=>updD(i,"useCases",(p.docs?.useCases??[]).map((x,j)=>j===ui?{...x,title:v}:x))} /></Field>
                          <Field label="Who"><Input value={uc.who} onChange={v=>updD(i,"useCases",(p.docs?.useCases??[]).map((x,j)=>j===ui?{...x,who:v}:x))} /></Field>
                          <Field label="Trigger"><Input value={uc.trigger} onChange={v=>updD(i,"useCases",(p.docs?.useCases??[]).map((x,j)=>j===ui?{...x,trigger:v}:x))} /></Field>
                        </div>
                        <Field label="Before"><Input value={uc.before??""} onChange={v=>updD(i,"useCases",(p.docs?.useCases??[]).map((x,j)=>j===ui?{...x,before:v}:x))} /></Field>
                        <Field label="After"><Input value={uc.after??""} onChange={v=>updD(i,"useCases",(p.docs?.useCases??[]).map((x,j)=>j===ui?{...x,after:v}:x))} /></Field>
                        <Field label="Steps (one per row)">
                          <StringListEditor value={uc.steps??[]} onChange={v=>updD(i,"useCases",(p.docs?.useCases??[]).map((x,j)=>j===ui?{...x,steps:v}:x))} placeholder="Step..." />
                        </Field>
                      </SectionCard>
                    ))}
                    <AddButton onClick={()=>updD(i,"useCases",[...(p.docs?.useCases??[]),{id:"",title:"",who:"",trigger:"",steps:[],before:"",after:""}])} label="Add use case" />
                  </>}

                  {/* BEFORE VS AFTER */}
                  {openSection==="beforeVsAfter" && <>
                    {(p.docs?.beforeVsAfter??[]).map((b,bi)=>(
                      <SectionCard key={bi} title={b.aspect||`Row ${bi+1}`} onRemove={()=>updD(i,"beforeVsAfter",(p.docs?.beforeVsAfter??[]).filter((_,j)=>j!==bi))}>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <Field label="Aspect"><Input value={b.aspect} onChange={v=>updD(i,"beforeVsAfter",(p.docs?.beforeVsAfter??[]).map((x,j)=>j===bi?{...x,aspect:v}:x))} /></Field>
                          <Field label="Before"><Input value={b.before} onChange={v=>updD(i,"beforeVsAfter",(p.docs?.beforeVsAfter??[]).map((x,j)=>j===bi?{...x,before:v}:x))} /></Field>
                          <Field label="After"><Input value={b.after} onChange={v=>updD(i,"beforeVsAfter",(p.docs?.beforeVsAfter??[]).map((x,j)=>j===bi?{...x,after:v}:x))} /></Field>
                        </div>
                      </SectionCard>
                    ))}
                    <AddButton onClick={()=>updD(i,"beforeVsAfter",[...(p.docs?.beforeVsAfter??[]),{aspect:"",before:"",after:""}])} label="Add row" />
                  </>}

                  {/* SCREENSHOTS */}
                  {openSection==="screenshots" && <>
                    {(p.docs?.screenshots??[]).map((s,si)=>(
                      <SectionCard key={si} title={s.url||`Screenshot ${si+1}`} onRemove={()=>updD(i,"screenshots",(p.docs?.screenshots??[]).filter((_,j)=>j!==si))}>
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="URL / path"><Input value={s.url} onChange={v=>updD(i,"screenshots",(p.docs?.screenshots??[]).map((x,j)=>j===si?{...x,url:v}:x))} placeholder="/ProjectName/img.png" /></Field>
                          <Field label="Caption"><Input value={s.caption??""} onChange={v=>updD(i,"screenshots",(p.docs?.screenshots??[]).map((x,j)=>j===si?{...x,caption:v}:x))} /></Field>
                        </div>
                        {s.url && <img src={s.url} alt="" className="h-20 w-auto rounded border border-border object-contain mt-1" />}
                      </SectionCard>
                    ))}
                    <AddButton onClick={()=>updD(i,"screenshots",[...(p.docs?.screenshots??[]),{url:"",caption:""}])} label="Add screenshot" />
                  </>}

                  {/* ARCHITECTURES */}
                  {openSection==="architectures" && <>
                    {(p.docs?.architectures??[]).map((a,ai)=>(
                      <SectionCard key={ai} title={a.title||`Diagram ${ai+1}`} onRemove={()=>updD(i,"architectures",(p.docs?.architectures??[]).filter((_,j)=>j!==ai))}>
                        <Field label="Title"><Input value={a.title??""} onChange={v=>updD(i,"architectures",(p.docs?.architectures??[]).map((x,j)=>j===ai?{...x,title:v}:x))} /></Field>
                        <Field label="Mermaid diagram code"><Textarea value={a.mermaid} onChange={v=>updD(i,"architectures",(p.docs?.architectures??[]).map((x,j)=>j===ai?{...x,mermaid:v}:x))} rows={10} /></Field>
                      </SectionCard>
                    ))}
                    <AddButton onClick={()=>updD(i,"architectures",[...(p.docs?.architectures??[]),{title:"",mermaid:"flowchart LR\n  A --> B"}])} label="Add diagram" />
                  </>}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <AddButton onClick={()=>{ setProjects(p=>[...p, blankProject()]); setOpenIdx(projects.length); setOpenSection("basic"); }} label="Add project" />
      <SaveBar saving={saving} status={status} onSave={save} />
    </div>
  );
}
