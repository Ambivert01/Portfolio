import { NextRequest, NextResponse } from "next/server";
import { readdirSync, statSync, writeFileSync, unlinkSync, existsSync } from "fs";
import { join, relative } from "path";
import { verifyToken } from "../auth/route";

const PUBLIC_DIR = join(process.cwd(), "public");

function auth(req: NextRequest): boolean {
  return verifyToken(req.headers.get("x-admin-token") ?? "");
}

function listFiles(dir: string, base: string): { name: string; path: string; size: number }[] {
  const results: { name: string; path: string; size: number }[] = [];
  try {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        results.push(...listFiles(full, base));
      } else {
        const rel = "/" + relative(base, full).replace(/\\/g, "/");
        results.push({ name: entry, path: rel, size: stat.size });
      }
    }
  } catch {}
  return results;
}

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const files = listFiles(PUBLIC_DIR, PUBLIC_DIR);
  return NextResponse.json({ files });
}

export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
  const bytes = await file.arrayBuffer();
  const dest = join(PUBLIC_DIR, file.name);
  writeFileSync(dest, Buffer.from(bytes));
  return NextResponse.json({ ok: true, path: "/" + file.name });
}

export async function DELETE(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { path } = await req.json();
  if (!path || typeof path !== "string") return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  // Prevent path traversal
  const full = join(PUBLIC_DIR, path.replace(/^\//, ""));
  if (!full.startsWith(PUBLIC_DIR)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!existsSync(full)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  unlinkSync(full);
  return NextResponse.json({ ok: true });
}
