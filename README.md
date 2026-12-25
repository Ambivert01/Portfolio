# Portfolio

Personal portfolio — Next.js 15 · TypeScript · Tailwind CSS · Framer Motion.  
Live: **[PARTH'S PORTFOLIO](https://portfolio-ambivert01.vercel.app)**

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 |
| Animation | Framer Motion v11 |
| Icons | Lucide React |
| Validation | Zod |
| Deploy | Vercel |

---

## Project Structure

```
portfolio/
├── app/
│   ├── page.tsx                # Home (/)
│   ├── about/                  # /about
│   ├── achievements/           # /achievements
│   ├── changelog/              # /changelog
│   ├── contact/                # /contact
│   ├── experience/             # /experience
│   ├── legal/license/          # /legal/license
│   ├── legal/privacy/          # /legal/privacy
│   ├── research/               # /research
│   ├── resume/                 # /resume
│   ├── stack/                  # /stack
│   ├── work/                   # /work
│   ├── work/[slug]/            # /work/:slug (case studies)
│   ├── writing/                # /writing
│   ├── admin-x9k2/             # Hidden admin panel (not linked publicly)
│   │   ├── page.tsx            # Password gate + admin shell
│   │   ├── AdminShell.tsx      # Sidebar + editor routing
│   │   └── editors/            # One editor component per content section (26 total)
│   └── api/admin/
│       ├── auth/route.ts       # POST — password login, returns token
│       ├── content/route.ts    # GET/POST — read/write content .ts files
│       └── files/route.ts      # GET/POST/DELETE — manage /public files
├── components/
│   ├── layout/
│   │   ├── Nav.tsx             # Sticky navbar, mobile menu, Cmd+K trigger
│   │   └── Footer.tsx          # Sitemap links, social links, track-rule divider
│   ├── sections/               # One component per content section (32 total)
│   └── ui/                     # Reusable primitives (21 total)
├── content/                    # All site data — edit via admin panel or directly
├── styles/
│   └── globals.css             # CSS variables, theme tokens, animations
├── lib/
│   ├── cn.ts                   # clsx + tailwind-merge utility
│   └── syncSkills.ts           # Syncs project stacks into skill groups
└── public/
    ├── Profile.png             # Hero profile photo
    ├── resume.pdf              # Downloadable resume
    └── certs/                  # Certificate images
```

---

## Pages

| Route | Description |
|---|---|
| `/` | Hero, Featured Work, Stack, Testimonials, Journey Timeline, Contact CTA |
| `/work` | All projects grid |
| `/work/[slug]` | Case study — problem, architecture, metrics, stack, gallery |
| `/about` | Bio, education, languages, fun facts, life, vision |
| `/experience` | Work timeline, certifications, leadership, courses |
| `/research` | Research papers and publications |
| `/writing` | Blog posts and articles |
| `/achievements` | Awards, recognitions, speaking, press, open source |
| `/stack` | Tech stack grouped by category |
| `/resume` | Resume viewer + download |
| `/contact` | Contact form (mailto), FAQ, coding profiles, feedback |
| `/changelog` | Site update history |
| `/legal/privacy` | Privacy policy |
| `/legal/license` | License |
| `/admin-x9k2` | Hidden admin panel — password protected, not linked publicly |

---

## Admin Panel

A hidden admin UI at `/admin-x9k2` for managing all content visually without editing TypeScript files.

### Access
- URL: `/admin-x9k2`
- Password: set via `ADMIN_PASSWORD` in `.env.local`
- Token stored in `localStorage` — expires after 24 hours

### What it covers
Every content section has a dedicated editor — 26 total:

| Editor | Controls |
|---|---|
| Site Config | Name, role, tagline, email, social links, resume URL, availability |
| Projects | Full CRUD — all fields including complete docs, use cases, architecture diagrams |
| Experience | Work timeline entries |
| Education | Degrees + test scores |
| Skills | Skill groups with items |
| Achievements | Awards + NOW strip (homepage) |
| Certifications | Certs with image preview |
| Research | Publications and technical reports |
| Writing | Blog posts and articles |
| Speaking | Speaking style card + talks list |
| Testimonials | Quotes with name, title, initials |
| Coding Profiles | Platform handles and stats |
| Open Source | OSS contributions |
| Press | Press mentions |
| Leadership | Leadership and community roles |
| Languages | Spoken languages with level |
| Courses | Courses with status |
| Media | Podcast / video appearances |
| Consuming | Books, wishlist, currently working |
| Life | Values, hobbies, quote, favorites, setup |
| Vision | Long-term goals |
| Fun Facts | Fun facts list |
| FAQ | Question + answer pairs |
| About | Extended bio sections |
| Changelog | Site update history |
| Public Files | Browse, upload, delete files in `/public` |

### Visibility control
Every item in every section has a **👁 visible / hidden toggle**. Items marked hidden are stored in the content file but filtered out before rendering publicly. This lets you:
- Add all projects but only show selected ones
- Draft entries without publishing them
- Hide outdated items without deleting them

Hidden items appear dimmed in the admin with a grey "hidden" badge. Visible items show a green "visible" badge. Toggle is instant — save to persist.

### API routes
| Route | Method | Purpose |
|---|---|---|
| `/api/admin/auth` | POST | Verify password, return 24h token |
| `/api/admin/content` | GET | Read a content `.ts` file |
| `/api/admin/content` | POST | Write a content `.ts` file |
| `/api/admin/files` | GET | List all files in `/public` recursively |
| `/api/admin/files` | POST | Upload a file to `/public` |
| `/api/admin/files` | DELETE | Delete a file from `/public` |

### Environment variables
```env
ADMIN_PASSWORD=your-password-here
ADMIN_JWT_SECRET=your-secret-here
```

---

## Content Files

All content lives in `/content/*.ts`. Edit via the admin panel or directly.

| File | What it controls |
|---|---|
| `site-config.ts` | Name, role, tagline, email, social links, resume URL |
| `projects.ts` | Projects (name, slug, stack, metrics, links, gallery, docs) |
| `experience.ts` | Work history timeline |
| `education.ts` | Degrees and institutions |
| `skills.ts` | Tech stack grouped by category |
| `achievements.ts` | Awards, recognitions + NOW strip |
| `certifications.ts` | Certs with credential URLs |
| `research.ts` | Papers and publications |
| `writing.ts` | Blog posts / articles |
| `speaking.ts` | Speaking style + talks |
| `testimonials.ts` | Quotes with name, title, initials |
| `codingProfiles.ts` | LeetCode, Codeforces, etc. stats |
| `openSource.ts` | OSS contributions |
| `press.ts` | Press mentions |
| `leadership.ts` | Leadership roles |
| `languages.ts` | Spoken languages |
| `courses.ts` | Courses and certifications |
| `media.ts` | Podcast / video appearances |
| `consuming.ts` | Books, podcasts, tools you follow |
| `life.ts` | Personal interests / hobbies |
| `vision.ts` | Long-term goals |
| `funfacts.ts` | Fun facts |
| `faq.ts` | Frequently asked questions |
| `about.ts` | Extended bio |
| `changelog.ts` | Site changelog entries |

### `visible` field
Every content type supports an optional `visible?: boolean` field. When `false`, the item is hidden from the public site. When `true` or absent, it renders normally. Set this via the admin toggle — no manual editing needed.

---

## UI Components

### Primitives (`components/ui/`)

| Component | Description |
|---|---|
| `Button` | `primary` (gradient), `secondary`, `ghost` variants |
| `Card` | Glass morphism card with accent hover glow |
| `Badge` | `neutral`, `active`, `amber` tones |
| `StatBlock` | Metric display — label + value |
| `SignalIndicator` | Blinking dot — amber/green/red status |
| `ThemeToggle` | Dark/light toggle |
| `AccessibilityMenu` | Font scale + reduce motion controls |
| `CommandPalette` | Cmd+K search palette |
| `KeyboardShortcuts` | `?` keyboard shortcuts panel |
| `ImagePlaceholder` | Slot for real images — replace with next/image |
| `Skeleton` | Loading skeleton |

### Motion Primitives (`components/ui/`)

| Component | Description |
|---|---|
| `RevealOnScroll` | Fade+slide in on scroll |
| `StaggerReveal` | Staggered children reveal |
| `TiltCard` | 3D tilt on hover |
| `Magnetic` | Magnetic pull on hover |
| `CursorSpotlight` | Accent glow follows cursor (desktop) |
| `ScrollProgress` | Gradient progress bar at top |
| `PageTransition` | Fade on route change |

---

## Color System

Two themes — toggled via `.light` class on `<html>`.

### Dark (default)
| Token | Value | Usage |
|---|---|---|
| `--accent` | `hsl(262 90% 66%)` | Electric violet — buttons, links, focus rings |
| `--accent2` | `hsl(188 90% 52%)` | Cyan — gradient pair with accent |
| `--bg` | Deep space navy | Page background |
| `--bg-elevated` | Slightly lighter | Cards, nav |
| `--bg-inset` | Slightly darker | Inputs, inset areas |

### Light
| Token | Value | Usage |
|---|---|---|
| `--accent` | `hsl(248 80% 58%)` | Rich indigo |
| `--accent2` | `hsl(174 72% 40%)` | Teal |
| `--bg` | Warm slate `94%` | Page background |
| `--bg-elevated` | Near white `98%` | Cards float above bg |
| `--bg-inset` | Slightly darker `88%` | Inputs |

Signal dots (amber/green/red) are semantic — not replaced by accent.

---

## Motion System

All motion respects `prefers-reduced-motion` and the in-app reduce-motion toggle.

- **Hero** — animated mesh-gradient bg (violet+cyan blobs), word-by-word stagger reveal, parallax photo (mouse-tracked), magnetic CTAs
- **ProjectCard** — 3D tilt on hover + scroll reveal
- **Global** — scroll progress bar (gradient), cursor spotlight, page-transition fade
- **Stack / Testimonials** — glass cards + staggered scroll reveal

---

## Getting Started

```bash
# install
npm install

# dev server
npm run dev

# production build
npm run build
```

---

## Before Deploy Checklist

- [ ] Fill all `[bracket]` placeholders in `content/site-config.ts`
- [ ] Fill all content files in `content/` (or use the admin panel)
- [ ] Set `ADMIN_PASSWORD` and `ADMIN_JWT_SECRET` in `.env.local`
- [ ] Add `public/resume.pdf`
- [ ] Add real profile photo at `public/Profile.png`
- [ ] Add `favicon.ico` to `public/`
- [ ] Add OG image to `public/`
- [ ] Update `siteConfig.url` to your live domain

---

## Deploy (Vercel)

Deployed on Vercel — zero config needed for Next.js.

```bash
# push to main → auto deploys
git push origin main
```

Or manually via Vercel dashboard → **Deployments** → **Redeploy**.

Add `ADMIN_PASSWORD` and `ADMIN_JWT_SECRET` as environment variables in the Vercel project settings before deploying.

---

## Adding Content

**Via admin panel** — go to `/admin-x9k2`, log in, pick the section, click **+ Add**, fill fields, save.

**Manually** — add one object to the relevant `content/*.ts` file:

```ts
// content/projects.ts
{
  slug: "my-project",
  name: "My Project",
  oneLiner: "One line description",
  status: "active",
  featured: true,
  visible: true,       // omit or true = shown publicly, false = hidden
  stack: ["Next.js", "TypeScript"],
  metrics: [{ label: "Users", value: "10k+" }],
  problem: "...",
}
```

Same pattern for any other content array — component renders it automatically.

---

## Intentionally Excluded

- Visitor counter / map — privacy + spam risk
- Guestbook — maintenance overhead
- Public analytics — privacy
- Language switcher — no multi-language content
- Real newsletter backend — mailto-based, labeled clearly

---

## License

MIT
