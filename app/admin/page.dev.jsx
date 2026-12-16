"use client";
// Local editor for app/content.json. Only exists while `npm run dev` runs (see next.config.mjs).
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Droplet, Droplets, ExternalLink, FlaskConical, ImagePlus,
  Loader2, Microscope, Pipette, Plus, Save, Syringe, TestTube, TestTubes, Trash2, Undo2, X,
} from "lucide-react";
import "./admin.css";

const ICONS = {
  syringe: Syringe, droplet: Droplet, droplets: Droplets, "test-tube": TestTube,
  "test-tubes": TestTubes, microscope: Microscope, pipette: Pipette, flask: FlaskConical,
};
const FIELDS = [
  ["brand", "Brand"],
  ["student", "Student name"],
  ["submittedTo", "Submitted to"],
  ["subject", "Subject"],
];

async function upload(folder, fileList) {
  const body = new FormData();
  body.set("folder", folder);
  for (const f of fileList) body.append("files", f);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const data = await res.json();
  if (!res.ok && !data.saved?.length) throw new Error(data.error || data.failed?.join(", ") || "Upload failed");
  return data;
}

export default function Admin() {
  const [content, setContent] = useState(null);
  const [saved, setSaved] = useState("");
  const [status, setStatus] = useState({ kind: "", text: "" });
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState(0);

  useEffect(() => {
    fetch("/api/admin/content")
      .then((r) => (r.ok ? r.json() : r.json().then((e) => Promise.reject(new Error(e.error)))))
      .then((c) => {
        setContent(c);
        setSaved(JSON.stringify(c));
      })
      .catch((e) => setStatus({ kind: "error", text: e.message || "Could not load content." }));
  }, []);

  const dirty = content && JSON.stringify(content) !== saved;
  useEffect(() => {
    const warn = (e) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (fn) => setContent((c) => fn(structuredClone(c)));
  const updateSection = (i, fn) => update((c) => (fn(c.sections[i]), c));

  async function save() {
    setBusy("save");
    setStatus({ kind: "", text: "" });
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setContent(data.content);
      setSaved(JSON.stringify(data.content));
      setStatus({ kind: "ok", text: "Saved. The site updates automatically." });
    } catch (e) {
      setStatus({ kind: "error", text: e.message || "Save failed." });
    } finally {
      setBusy("");
    }
  }

  async function addPhotos(i, files) {
    if (!files?.length) return;
    setBusy("upload-" + i);
    setStatus({ kind: "", text: "" });
    try {
      const { saved: added, failed } = await upload(content.sections[i].name, files);
      updateSection(i, (s) => s.photos.push(...added.map(({ src, caption }) => ({ src, caption }))));
      setStatus({
        kind: failed?.length ? "error" : "ok",
        text: `Added ${added.length} photo${added.length === 1 ? "" : "s"}${failed?.length ? `. Skipped: ${failed.join(", ")}` : ""}. Remember to save.`,
      });
    } catch (e) {
      setStatus({ kind: "error", text: e.message });
    } finally {
      setBusy("");
    }
  }

  async function replaceCover(i, files) {
    if (!files?.length) return;
    setBusy("cover-" + i);
    try {
      const { saved: added } = await upload("covers", [files[0]]);
      updateSection(i, (s) => (s.cover = added[0].src));
      setStatus({ kind: "ok", text: "Cover replaced. Remember to save." });
    } catch (e) {
      setStatus({ kind: "error", text: e.message });
    } finally {
      setBusy("");
    }
  }

  function moveSection(i, step) {
    const j = i + step;
    if (j < 0 || j >= content.sections.length) return;
    update((c) => {
      [c.sections[i], c.sections[j]] = [c.sections[j], c.sections[i]];
      return c;
    });
    setOpen(j);
  }

  function movePhoto(i, p, step) {
    updateSection(i, (s) => {
      const q = p + step;
      if (q < 0 || q >= s.photos.length) return;
      [s.photos[p], s.photos[q]] = [s.photos[q], s.photos[p]];
    });
  }

  function addSection() {
    update((c) => {
      c.sections.push({ name: `New section ${c.sections.length + 1}`, cover: c.sections[0]?.cover || "/cover0.webp", icon: "droplet", span: 1, description: "", photos: [] });
      return c;
    });
    setOpen(content.sections.length);
  }

  function removeSection(i) {
    const s = content.sections[i];
    if (!confirm(`Remove the "${s.name}" section and its ${s.photos.length} photo links? The image files stay in public/photos.`)) return;
    update((c) => (c.sections.splice(i, 1), c));
    setOpen(-1);
  }

  if (!content) {
    return (
      <main className="adm">
        <p className={`adm-status ${status.kind}`}>{status.text || "Loading…"}</p>
      </main>
    );
  }

  return (
    <main className="adm">
      <header className="adm-top">
        <div>
          <h1>Portfolio admin</h1>
          <p>Changes save to <code>app/content.json</code> and <code>public/photos/</code>.</p>
        </div>
        <div className="adm-actions">
          <a className="adm-btn ghost" href="/" target="_blank" rel="noreferrer">
            View site <ExternalLink size={14} />
          </a>
          <button className="adm-btn ghost" disabled={!dirty || !!busy} onClick={() => setContent(JSON.parse(saved))}>
            <Undo2 size={14} /> Discard
          </button>
          <button className="adm-btn" disabled={!dirty || !!busy} onClick={save}>
            {busy === "save" ? <Loader2 size={14} className="spin" /> : <Save size={14} />} {dirty ? "Save changes" : "Saved"}
          </button>
        </div>
      </header>
      {status.text && (
        <p className={`adm-status ${status.kind}`} role="status">
          {status.text}
          <button aria-label="Dismiss" onClick={() => setStatus({ kind: "", text: "" })}><X size={14} /></button>
        </p>
      )}

      <section className="adm-card">
        <h2>Page details</h2>
        <div className="adm-fields">
          {FIELDS.map(([key, label]) => (
            <label key={key}>
              {label}
              <input value={content.portfolio[key] || ""} onChange={(e) => update((c) => ((c.portfolio[key] = e.target.value), c))} />
            </label>
          ))}
          <label>
            Gallery heading
            <input value={content.galleryTitle || ""} onChange={(e) => update((c) => ((c.galleryTitle = e.target.value), c))} />
          </label>
        </div>
      </section>

      <div className="adm-sections-head">
        <h2>Sections</h2>
        <button className="adm-btn ghost" onClick={addSection}><Plus size={14} /> Add section</button>
      </div>

      {content.sections.map((s, i) => {
        const Icon = ICONS[s.icon] || Droplet;
        const isOpen = open === i;
        return (
          <section className="adm-card adm-section" key={i}>
            <div className="adm-section-head">
              <button className="adm-section-toggle" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                <img src={s.cover} alt="" />
                <span>
                  <strong><Icon size={15} /> {s.name}</strong>
                  <small>{s.photos.length} photo{s.photos.length === 1 ? "" : "s"} · card width {s.span}</small>
                </span>
              </button>
              <div className="adm-icons">
                <button title="Move up" aria-label="Move section up" disabled={i === 0} onClick={() => moveSection(i, -1)}><ArrowUp size={15} /></button>
                <button title="Move down" aria-label="Move section down" disabled={i === content.sections.length - 1} onClick={() => moveSection(i, 1)}><ArrowDown size={15} /></button>
                <button title="Remove section" aria-label="Remove section" className="danger" onClick={() => removeSection(i)}><Trash2 size={15} /></button>
              </div>
            </div>

            {isOpen && (
              <div className="adm-section-body">
                <div className="adm-fields">
                  <label>
                    Name
                    <input value={s.name} onChange={(e) => updateSection(i, (x) => (x.name = e.target.value))} />
                  </label>
                  <label>
                    Icon
                    <select value={s.icon} onChange={(e) => updateSection(i, (x) => (x.icon = e.target.value))}>
                      {Object.keys(ICONS).map((k) => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </label>
                  <label>
                    Card width
                    <select value={s.span} onChange={(e) => updateSection(i, (x) => (x.span = Number(e.target.value)))}>
                      <option value={1}>1 column</option>
                      <option value={2}>2 columns</option>
                      <option value={3}>Full width</option>
                    </select>
                  </label>
                  <label className="wide">
                    Description
                    <textarea rows={2} value={s.description} onChange={(e) => updateSection(i, (x) => (x.description = e.target.value))} />
                  </label>
                </div>

                <div className="adm-cover">
                  <img src={s.cover} alt={`${s.name} cover`} />
                  <div>
                    <strong>Cover image</strong>
                    <p>Used in the hero ribbon and as the placeholder when a section has no photos.</p>
                    <label className="adm-btn ghost file">
                      {busy === "cover-" + i ? <Loader2 size={14} className="spin" /> : <ImagePlus size={14} />} Replace cover
                      <input type="file" accept="image/*" onChange={(e) => (replaceCover(i, e.target.files), (e.target.value = ""))} />
                    </label>
                  </div>
                </div>

                <div className="adm-photos-head">
                  <strong>Photos</strong>
                  <span>The first 6 show in the notebook and print edition; all show in the gallery.</span>
                </div>
                <Dropzone busy={busy === "upload-" + i} onFiles={(f) => addPhotos(i, f)} />
                <ul className="adm-photos">
                  {s.photos.map((p, k) => (
                    <li key={p.src + k} className={k < 6 ? "featured" : ""}>
                      <div className="thumb">
                        <img src={p.src} alt="" loading="lazy" />
                        <span className="num">{k + 1}</span>
                      </div>
                      <input
                        placeholder={`${s.name} - Photo ${k + 1}`}
                        value={p.caption}
                        aria-label={`Caption for photo ${k + 1}`}
                        onChange={(e) => updateSection(i, (x) => (x.photos[k].caption = e.target.value))}
                      />
                      <div className="adm-icons">
                        <button aria-label="Move earlier" disabled={k === 0} onClick={() => movePhoto(i, k, -1)}><ArrowLeft size={14} /></button>
                        <button aria-label="Move later" disabled={k === s.photos.length - 1} onClick={() => movePhoto(i, k, 1)}><ArrowRight size={14} /></button>
                        <button aria-label="Use as cover" title="Use as cover" onClick={() => updateSection(i, (x) => (x.cover = p.src))}><ImagePlus size={14} /></button>
                        <button aria-label="Remove photo" className="danger" onClick={() => updateSection(i, (x) => x.photos.splice(k, 1))}><Trash2 size={14} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
                {s.photos.length === 0 && <p className="adm-empty">No photos yet. The page shows views of the cover image instead.</p>}
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}

function Dropzone({ onFiles, busy }) {
  const [over, setOver] = useState(false);
  const input = useRef(null);
  return (
    <div
      className={`adm-drop ${over ? "over" : ""}`}
      onDragOver={(e) => (e.preventDefault(), setOver(true))}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(e.dataTransfer.files);
      }}
      onClick={() => input.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
    >
      {busy ? <Loader2 className="spin" /> : <ImagePlus />}
      <span>{busy ? "Uploading…" : "Drop photos here or click to choose"}</span>
      <small>JPG, PNG or WebP. Resized to 1600px WebP automatically.</small>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => (onFiles(e.target.files), (e.target.value = ""))} />
    </div>
  );
}
