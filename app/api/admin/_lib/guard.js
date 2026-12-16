import path from "node:path";

export const ROOT = process.cwd();
export const CONTENT_FILE = path.join(ROOT, "app", "content.json");
export const PUBLIC_DIR = path.join(ROOT, "public");

// The editor writes to files in this project, so only answer requests made on this computer.
export function localOnly(request) {
  const host = (request.headers.get("host") || "").split(":")[0];
  const ok = ["localhost", "127.0.0.1", "[::1]"].includes(host);
  return ok ? null : Response.json({ error: "Admin is only available on localhost." }, { status: 403 });
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "section";
}
