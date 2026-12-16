import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { PUBLIC_DIR, localOnly, slugify } from "../_lib/guard";

export const dynamic = "force-dynamic";
const MAX_BYTES = 40 * 1024 * 1024;

// POST multipart form: folder=<section name or "covers">, files=<one or more images>
// Saves each image as a web-sized WebP in public/photos/<folder>/ and returns the paths.
export async function POST(request) {
  const denied = localOnly(request);
  if (denied) return denied;
  const form = await request.formData();
  const folder = slugify(form.get("folder"));
  const files = form.getAll("files").filter((f) => typeof f === "object" && f.size > 0);
  if (!files.length) return Response.json({ error: "No images were sent." }, { status: 400 });

  const dir = path.join(PUBLIC_DIR, "photos", folder);
  await mkdir(dir, { recursive: true });
  const saved = [];
  const failed = [];
  for (const [i, file] of files.entries()) {
    if (file.size > MAX_BYTES) {
      failed.push(`${file.name} (over 40 MB)`);
      continue;
    }
    const name = `${Date.now().toString(36)}-${i + 1}.webp`;
    try {
      await sharp(Buffer.from(await file.arrayBuffer()))
        .rotate() // respect phone camera orientation
        .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(path.join(dir, name));
      saved.push({ src: `/photos/${folder}/${name}`, caption: "", original: file.name });
    } catch {
      failed.push(`${file.name} (not a readable image)`);
    }
  }
  return Response.json({ saved, failed }, { status: saved.length ? 200 : 400 });
}
