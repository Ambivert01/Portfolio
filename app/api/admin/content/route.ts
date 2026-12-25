import { NextRequest, NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { verifyToken } from "../auth/route";

const CONTENT_DIR = join(process.cwd(), "content");

const ALLOWED_FILES = [
  "site-config",
  "projects",
  "experience",
  "education",
  "skills",
  "achievements",
  "certifications",
  "research",
  "writing",
  "speaking",
  "testimonials",
  "codingProfiles",
  "openSource",
  "press",
  "leadership",
  "languages",
  "courses",
  "media",
  "consuming",
  "life",
  "vision",
  "funfacts",
  "faq",
  "about",
  "changelog",
  "skill-category-map",
];

function auth(req: NextRequest): boolean {
  const token = req.headers.get("x-admin-token") ?? "";
  return verifyToken(token);
}

// GET /api/admin/content?file=site-config
export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const file = req.nextUrl.searchParams.get("file");
  if (!file || !ALLOWED_FILES.includes(file)) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }

  try {
    const src = readFileSync(join(CONTENT_DIR, `${file}.ts`), "utf-8");
    return NextResponse.json({ src });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}

// POST /api/admin/content  body: { file, src }
export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { file, src } = await req.json();
  if (!file || !ALLOWED_FILES.includes(file)) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }
  if (typeof src !== "string" || src.length === 0) {
    return NextResponse.json({ error: "Empty source" }, { status: 400 });
  }

  try {
    writeFileSync(join(CONTENT_DIR, `${file}.ts`), src, "utf-8");
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
