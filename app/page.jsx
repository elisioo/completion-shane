"use client";
import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import gsap from "gsap";
import ProcessComic from "./ProcessComic";
import CellTrail from "./CellTrail";
import FolderFloat from "./FolderFloat";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { albums, portfolio, galleryTitle } from "./portfolioData";
import PhotoDialog from "./components/PhotoDialog";
import PrintEditionLink from "./PrintEditionLink";
import SiteFooter from "./SiteFooter";
import VinylPlayer from "./components/VinylPlayer";
import VideoSection from "./components/VideoSection";

// Two passes give each procedure room for a second image on the ribbon.
const ribbon = [0, 1].flatMap((index) =>
  albums.map(({ gallery, src }) => gallery[index]?.src ?? gallery[0]?.src ?? src),
);
const HELIX = { perTurn: 7, slices: 4, pitch: 1.34, tiltZ: -17, tiltX: -9 };
const px = (value) => value + "px";

function prepareRibbon(hero) {
  const view = hero.querySelector(".procedure-helix");
  const group = view.firstElementChild;
  const screw = group.firstElementChild;
  const slices = Array.from(screw.children);
  const S = HELIX.slices;
  const L = {};
  function layout() {
    const W = view.clientWidth,
      H = view.clientHeight;
    if (!W || !H) return;
    const U = Math.max(Math.min(W, H * 1.6), H * 0.62);
    L.cw = U * 0.4;
    L.ch = L.cw / 1.5;
    L.dTheta = (Math.PI * 2) / HELIX.perTurn;
    L.R = L.cw / L.dTheta;
    L.pitch = L.ch * HELIX.pitch;
    L.persp = U * 1.05;
    view.style.perspective = px(L.persp);
    const sw = 2 * L.R * Math.sin(L.dTheta / S / 2);
    screw.style.setProperty("--helix-panel-width", px(sw * S));
    const dy = (L.pitch * (L.dTheta / S)) / (Math.PI * 2);
    const skew = (Math.atan2(dy, sw) * 180) / Math.PI;
    // two faces per slice, both readable: the back one is turned round and
    // shows the mirror segment, so the ribbon never shows reversed text
    for (let k = 0; k < slices.length; k++) {
      const back = k % 2;
      const i = Math.floor(k / (2 * S));
      const j = Math.floor(k / 2) % S;
      const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S);
      const y = -(L.pitch * a) / (Math.PI * 2);
      const el = slices[k];
      // 1px of overlap each side hides the anti-aliasing hairline at every seam
      el.style.width = px(sw + 2);
      el.style.height = px(L.ch);
      el.style.setProperty(
        "--helix-panel-offset",
        px(1 - (back ? S - 1 - j : j) * sw),
      );
      el.style.transform =
        "rotateY(" +
        ((a * 180) / Math.PI).toFixed(3) +
        "deg) translate3d(" +
        px(-sw / 2 - 1) +
        "," +
        px(y - L.ch / 2 + dy / 2) +
        "," +
        px(L.R) +
        ") skewY(" +
        (-skew).toFixed(3) +
        "deg)" +
        (back ? " translateX(" + px(sw + 2) + ") rotateY(180deg)" : "");
    }

    L.height = H;
    L.width = W;
  }
  const progress = { value: 0 };
  function draw() {
    const t = progress.value;
    view.style.visibility = t > 0 && t < 1 ? "visible" : "hidden";
    if (!L.height || t <= 0 || t >= 1) return;
    view.style.opacity = Math.min(1, t / 0.08, (1 - t) / 0.08);
    const rise = 0.35 * (0.5 - 0.5 * Math.cos(Math.PI * t)) + 0.65 * t;
    const spin = (-0.85 + 2.1 * t) * Math.PI;
    const span = (L.pitch * ribbon.length) / HELIX.perTurn;
    const halfTravel = (L.height + span) / 2;
    const entry = halfTravel + 0.35 * L.ch;
    const exit = halfTravel + 1.6 * L.ch;
    const screwY = (-L.pitch * spin) / (2 * Math.PI);
    const y = entry - (entry + exit) * rise + span / 2 - screwY;
    group.style.transform = `translate3d(${px(-L.width * 0.04)}, ${px(y)}, ${px(-L.R)}) rotateZ(${HELIX.tiltZ}deg) rotateX(${HELIX.tiltX}deg)`;
    screw.style.transform = `rotateY(${spin}rad) translateY(${px(screwY)})`;
  }
  function refresh() {
    layout();
    draw();
  }
  refresh();
  return { progress, draw, refresh };
}

const photoGroups = albums.map(({ name, gallery }) => ({
  name,
  photos: gallery.map((photo) => ({ ...photo, name })),
}));
const pins = photoGroups.flatMap((group, groupIndex) =>
  group.photos.map((photo, index) => ({ photo, index, groupIndex }))
).sort((a, b) => a.index - b.index);

export default function Portfolio() {
  const main = useRef(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selection, select] = useState({ group: 0, index: 0 });
  const [filter, setFilter] = useState(null);
  const [guideDismissed, setGuideDismissed] = useState(false);
  const downloadLink = useRef(null);
  const group = photoGroups[selection.group];
  function open(groupIndex, index = 0) {
    select({ group: groupIndex, index });
    setViewerOpen(true);
  }
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = main.current,
      progressBar = root.querySelector(".scroll-progress"),
      backToTop = root.querySelector(".back-to-top");
    const motion = gsap.matchMedia();
    motion.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const hero = root.querySelector(".hero");
        const helix = prepareRibbon(hero);
        const reveal = gsap.timeline({
          defaults: { duration: 0.75, ease: "none" },
          scrollTrigger: {
            trigger: hero,
            pin: hero,
            onRefresh: helix.refresh,
            start: "top top",
            end: () => "+=" + hero.offsetHeight * 1.8,
            scrub: 0.2,
            invalidateOnRefresh: true,
          },
        });
        reveal.to(
          helix.progress,
          { value: 1, duration: 1, onUpdate: helix.draw },
          0,
        );
        reveal
          .to(
            ".hero-actions",
            { autoAlpha: 0, duration: 0.16, ease: "power1.out" },
            0.06,
          )
          .to(
            ".hero-frame",
            { yPercent: -10, scale: 0.94, opacity: 0.5 },
            0,
          )
          .to(
            ".hero-art",
            { yPercent: -10, scale: 0.94, opacity: 0.5 },
            0,
          )
          .to(
            ".hero-name > span:first-child",
            { "--hero-first-shift": "100cqw" },
            0,
          )
          .to(
            ".hero-surname",
            { "--hero-surname-shift": "-100cqw" },
            0,
          )
          .to(
            ".hero-portrait",
            { "--hero-portrait-shift": "100cqw" },
            0,
          );
        return () => {
          hero.querySelector(".procedure-helix").style.visibility = "hidden";
        };
      },
      root,
    );
    function updateScrollProgress(trigger) {
      progressBar.style.transform = `scaleX(${trigger.progress})`;
      backToTop.hidden = trigger.end - trigger.scroll() > window.innerHeight / 4;
    }
    const pageProgress = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: updateScrollProgress,
      onRefresh: updateScrollProgress,
    });
    return () => {
      pageProgress.kill();
      motion.revert();
    };
  }, []);
  return (
    <main ref={main} id="top" tabIndex={-1}>
      <div className="scroll-progress" aria-hidden="true" />
      <header className="hero">
        <CellTrail />
        <div className="hero-frame">
          <div className="hero-art">
            <nav className="hero-nav" aria-label="Primary navigation">
              <a href={portfolio.pdf} data-text="PREVIEW" aria-label="Preview PDF">
                <span>Preview</span>
              </a>
              <a href="#all-photos" data-text="ALL PHOTOS">
                <span>All photos</span>
              </a>
              <a href="#top" className="current" data-text="HEMATOLOGY">
                <span>HEMATOLOGY</span>
              </a>
              <a href="#procedures" data-text="PROCEDURES">
                <span>Procedures</span>
              </a>
              <a href="#videos" data-text="VIDEO"><span>Video</span></a>
            </nav>
            <p className="hero-portfolio-kicker">COMPLETION PORTFOLIO</p>
            <h1 className="hero-name">
              <span>
                Nicole Sha<span className="hero-name-ending">ne</span>
              </span>
              <span className="hero-surname">Jumawid</span>
            </h1>
            <div className="hero-actions">
              <FolderFloat
                label={portfolio.submittedTo}
                sublabel="Open instructor folder"
                trigger="click"
                width={170}
                height={100}
                radius={10}
                flapAngle={26}
                folderColor="#81224c"
                frontColor="#a32c60"
                paperColor="#ffe0ec"
                labelColor="#fff4f8"
              />
              <a className="hero-scroll" href="#procedures">
                Explore the procedures <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <img
            className="hero-portrait"
            src={portfolio.portrait}
            width="400"
            height="500"
            alt={portfolio.student}
            fetchPriority="high"
          />
        </div>
        <div
          aria-hidden="true"
          className="procedure-helix"
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            visibility: "hidden",
            zIndex: 3,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transformStyle: "preserve-3d",
            }}
          >
            <div style={{ transformStyle: "preserve-3d" }}>
              {ribbon.flatMap((src, i) =>
                Array.from({ length: HELIX.slices * 2 }, (_, j) => (
                  <div
                    key={i + "-" + j}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      transformOrigin: "0 0",
                      backfaceVisibility: "hidden",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        insetBlock: 0,
                        left: "var(--helix-panel-offset)",
                        width: "var(--helix-panel-width)",
                        background: `center / cover no-repeat url(${JSON.stringify(src)})`,
                      }}
                    />
                  </div>
                )),
              )}
            </div>
          </div>
        </div>
      </header>
      <ProcessComic />
      <VideoSection />
      <section className="photo-gallery" id="all-photos" aria-labelledby="gallery-title">
        <div className="photo-gallery-inner">
          <h2 id="gallery-title">{galleryTitle}</h2>
          <div className="gallery-filters" role="group" aria-label="Filter photos by procedure">
            <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>All</button>
            {photoGroups.map(({ name }, i) => (
              <button type="button" key={name} aria-pressed={filter === i} onClick={() => setFilter(i)}>{name}</button>
            ))}
          </div>
          <div className="photo-wall">
            {pins.filter(({ groupIndex }) => filter === null || groupIndex === filter).map(({ photo, index, groupIndex }) => (
              <button type="button" key={groupIndex + "-" + index} className="photo-pin"
                aria-label={`Open ${photo.caption}`} onClick={() => open(groupIndex, index)}>
                <img src={photo.src} alt="" width={photo.width} height={photo.height} loading="lazy" />
                <span className="pin-caption"><strong>{photo.name}</strong><small>{String(index + 1).padStart(2, "0")}</small></span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <PrintEditionLink />
      <SiteFooter />
      <VinylPlayer />
      <div className="pdf-control">
        <a ref={downloadLink} className="floating-pdf" href={portfolio.pdf} download aria-label="Download completion portfolio PDF">
          <Download size={18} aria-hidden="true" />
        </a>
        {!guideDismissed && (
          <div className="pdf-guide">
            <span>Download the completion portfolio PDF here.</span>
            <button type="button" aria-label="Dismiss download guide" onClick={() => {
              setGuideDismissed(true);
              downloadLink.current?.focus({ preventScroll: true });
            }}>
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <a className="back-to-top" href="#top" aria-label="Back to top" hidden>
        <span aria-hidden="true">↑</span>
      </a>
      <PhotoDialog
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        title={group.name}
        photos={group.photos}
        index={selection.index}
        onIndexChange={(index) => select((s) => ({ ...s, index }))}
      />
    </main>
  );
}
