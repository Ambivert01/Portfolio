"use client";
import { useState } from "react";
import SiteConfigEditor from "./editors/SiteConfigEditor";
import ProjectsEditor from "./editors/ProjectsEditor";
import ExperienceEditor from "./editors/ExperienceEditor";
import EducationEditor from "./editors/EducationEditor";
import SkillsEditor from "./editors/SkillsEditor";
import AchievementsEditor from "./editors/AchievementsEditor";
import CertificationsEditor from "./editors/CertificationsEditor";
import ResearchEditor from "./editors/ResearchEditor";
import WritingEditor from "./editors/WritingEditor";
import SpeakingEditor from "./editors/SpeakingEditor";
import TestimonialsEditor from "./editors/TestimonialsEditor";
import CodingProfilesEditor from "./editors/CodingProfilesEditor";
import OpenSourceEditor from "./editors/OpenSourceEditor";
import PressEditor from "./editors/PressEditor";
import LeadershipEditor from "./editors/LeadershipEditor";
import LanguagesEditor from "./editors/LanguagesEditor";
import CoursesEditor from "./editors/CoursesEditor";
import MediaEditor from "./editors/MediaEditor";
import ConsumingEditor from "./editors/ConsumingEditor";
import LifeEditor from "./editors/LifeEditor";
import VisionEditor from "./editors/VisionEditor";
import FunFactsEditor from "./editors/FunFactsEditor";
import FaqEditor from "./editors/FaqEditor";
import AboutEditor from "./editors/AboutEditor";
import ChangelogEditor from "./editors/ChangelogEditor";
import PublicFilesEditor from "./editors/PublicFilesEditor";

const SECTIONS = [
  { id: "site-config", label: "Site Config" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "achievements", label: "Achievements" },
  { id: "certifications", label: "Certifications" },
  { id: "research", label: "Research" },
  { id: "writing", label: "Writing" },
  { id: "speaking", label: "Speaking" },
  { id: "testimonials", label: "Testimonials" },
  { id: "codingProfiles", label: "Coding Profiles" },
  { id: "openSource", label: "Open Source" },
  { id: "press", label: "Press" },
  { id: "leadership", label: "Leadership" },
  { id: "languages", label: "Languages" },
  { id: "courses", label: "Courses" },
  { id: "media", label: "Media" },
  { id: "consuming", label: "Consuming" },
  { id: "life", label: "Life" },
  { id: "vision", label: "Vision" },
  { id: "funfacts", label: "Fun Facts" },
  { id: "faq", label: "FAQ" },
  { id: "about", label: "About" },
  { id: "changelog", label: "Changelog" },
  { id: "public-files", label: "Public Files" },
];

export default function AdminShell({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [active, setActive] = useState("site-config");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  function renderEditor() {
    const props = { token };
    switch (active) {
      case "site-config": return <SiteConfigEditor {...props} />;
      case "projects": return <ProjectsEditor {...props} />;
      case "experience": return <ExperienceEditor {...props} />;
      case "education": return <EducationEditor {...props} />;
      case "skills": return <SkillsEditor {...props} />;
      case "achievements": return <AchievementsEditor {...props} />;
      case "certifications": return <CertificationsEditor {...props} />;
      case "research": return <ResearchEditor {...props} />;
      case "writing": return <WritingEditor {...props} />;
      case "speaking": return <SpeakingEditor {...props} />;
      case "testimonials": return <TestimonialsEditor {...props} />;
      case "codingProfiles": return <CodingProfilesEditor {...props} />;
      case "openSource": return <OpenSourceEditor {...props} />;
      case "press": return <PressEditor {...props} />;
      case "leadership": return <LeadershipEditor {...props} />;
      case "languages": return <LanguagesEditor {...props} />;
      case "courses": return <CoursesEditor {...props} />;
      case "media": return <MediaEditor {...props} />;
      case "consuming": return <ConsumingEditor {...props} />;
      case "life": return <LifeEditor {...props} />;
      case "vision": return <VisionEditor {...props} />;
      case "funfacts": return <FunFactsEditor {...props} />;
      case "faq": return <FaqEditor {...props} />;
      case "about": return <AboutEditor {...props} />;
      case "changelog": return <ChangelogEditor {...props} />;
      case "public-files": return <PublicFilesEditor {...props} />;
      default: return null;
    }
  }

  return (
    <div className="flex h-screen bg-bg text-fg overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-52" : "w-0"} shrink-0 transition-all duration-200 overflow-hidden border-r border-border bg-bg-elevated flex flex-col`}>
        <div className="px-4 py-4 border-b border-border">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Admin</p>
          <p className="mt-0.5 text-sm font-medium text-fg">Portfolio CMS</p>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={`w-full text-left px-4 py-2 text-sm transition-colors ${active === s.id ? "bg-accent/15 text-accent font-medium" : "text-fg-muted hover:bg-bg-inset hover:text-fg"}`}
            >
              {s.label}
            </button>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-border">
          <button onClick={onLogout} className="text-xs text-fg-subtle hover:text-red-400 transition-colors">
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center gap-3 border-b border-border bg-bg-elevated px-4 py-3 shrink-0">
          <button onClick={() => setSidebarOpen(v => !v)} className="text-fg-muted hover:text-fg text-lg leading-none">☰</button>
          <span className="font-mono text-xs text-fg-subtle uppercase tracking-widest">
            {SECTIONS.find(s => s.id === active)?.label}
          </span>
          <a href="/" target="_blank" className="ml-auto text-xs text-fg-subtle hover:text-accent transition-colors">
            View site →
          </a>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          {renderEditor()}
        </main>
      </div>
    </div>
  );
}
