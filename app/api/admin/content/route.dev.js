import { readFile, writeFile, rename } from "node:fs/promises";
import { CONTENT_FILE, localOnly } from "../_lib/guard";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const denied = localOnly(request);
  if (denied) return denied;
  return Response.json(JSON.parse(await readFile(CONTENT_FILE, "utf8")));
}

function validate(data) {
  if (!data || typeof data !== "object") return "Content must be an object.";
  if (!data.portfolio || typeof data.portfolio !== "object") return "Missing portfolio details.";
  if (!Array.isArray(data.sections) || data.sections.length === 0) return "Add at least one section.";
  const names = new Set();
  for (const s of data.sections) {
    if (!s.name?.trim()) return "Every section needs a name.";
    if (names.has(s.name.trim().toLowerCase())) return `Two sections are named "${s.name}".`;
    names.add(s.name.trim().toLowerCase());
    if (!s.cover) return `"${s.name}" needs a cover image.`;
    if (!Array.isArray(s.photos)) return `"${s.name}" photos must be a list.`;
    if (s.photos.some((p) => typeof p?.src !== "string" || !p.src.startsWith("/"))) return `"${s.name}" has a photo without a valid path.`;
    if (![1, 2, 3].includes(Number(s.span))) return `"${s.name}" card width must be 1, 2 or 3.`;
  }
  return null;
}

export async function PUT(request) {
  const denied = localOnly(request);
  if (denied) return denied;
  let data;
  try {
    data = await request.json();
  } catch {
    return Response.json({ error: "Could not read the request." }, { status: 400 });
  }
  const problem = validate(data);
  if (problem) return Response.json({ error: problem }, { status: 400 });
  const clean = {
    portfolio: data.portfolio,
    galleryTitle: data.galleryTitle || "All photos",
    sections: data.sections.map((s) => ({
      name: s.name.trim(),
      cover: s.cover,
      icon: s.icon || "droplet",
      span: Number(s.span),
      description: s.description || "",
      photos: s.photos.map((p) => ({ src: p.src, width: p.width, height: p.height, caption: p.caption || "" })),
    })),
  };
  // Write to a temp file first so a crash never leaves half a JSON file.
  const tmp = CONTENT_FILE + ".tmp";
  await writeFile(tmp, JSON.stringify(clean, null, 2) + "\n");
  await rename(tmp, CONTENT_FILE);
  return Response.json({ ok: true, content: clean });
}
