"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ProcedureNotebook from "./ProcedureNotebook";
import CellTrail from "./CellTrail";
import FolderFloat from "./FolderFloat";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { albums, portfolio } from "./portfolioData";
import PrintEditionLink from "./PrintEditionLink";

// Two passes give five covers enough length to wrap around the axis.
const ribbon = [...albums, ...albums];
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
      el.style.backgroundSize = px(sw * S) + " " + px(L.ch);
      el.style.backgroundPosition =
        px(1 - (back ? S - 1 - j : j) * sw) + " 0px";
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

const photoGroups = albums.map(({ name, photos }) => ({
  name,
  photos: photos.map((photo) => ({ ...photo, name })),
}));
const allPhotos = photoGroups.flatMap(({ photos }) => photos);
const galleryFilters = [{ name: "All", photos: allPhotos }, ...photoGroups];
const curve =
  "M374 209 C345 254 214 224 196 291 S154 444 204 514 C241 600 416 522 475 602 S522 728 449 779 C384 844 269 786 222 846 S135 990 211 1056 C247 1120 410 1086 473 1162 S526 1275 450 1330 C382 1397 276 1346 225 1404 S167 1560 212 1607";
function Photo({ photo, loading, cropToFrame = false }) {
  const scale = cropToFrame ? 1 : photo.scale;
  return (
    <img
      src={photo.src}
      alt={photo.caption}
      loading={loading}
      style={{
        objectPosition: photo.position,
        objectFit: cropToFrame || scale !== 1 ? "cover" : "contain",
        transformOrigin: photo.position,
        transform: "scale(" + scale + ")",
      }}
    />
  );
}
export default function Portfolio() {
  const main = useRef(null),
    viewer = useRef(null),
    galleryGrid = useRef(null);
  const [activeFilter, setActiveFilter] = useState(galleryFilters[0]);
  const [selection, select] = useState({ photos: allPhotos, index: 0 });
  const photo = selection.photos[selection.index];
  function open(photos, index) {
    select({ photos, index });
    viewer.current.showModal();
  }
  function move(step) {
    select((s) => ({
      ...s,
      index: (s.index + step + s.photos.length) % s.photos.length,
    }));
  }
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = main.current,
      dot = root.querySelector(".bead"),
      path = root.querySelector(".thread"),
      progressBar = root.querySelector(".scroll-progress"),
      backToTop = root.querySelector(".back-to-top");
    const motion = gsap.matchMedia();
    let alive = true,
      release;
    motion.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const hero = root.querySelector(".hero");
        const sheet = root.querySelector(".sheet");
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
          )
          .fromTo(
            sheet,
            { y: () => hero.offsetHeight * 0.06 },
            { y: 0, ease: "power1.out" },
            0,
          );
        const length = path.getTotalLength(),
          pos = { p: 0 };
        function draw() {
          const pt = path.getPointAtLength(length * pos.p);
          dot.style.left = (100 * pt.x) / 697 + "%";
          dot.style.top = (100 * (pt.y - 209)) / 1839 + "%";
          path.style.strokeDashoffset = length * (1 - pos.p);
        }
        path.style.strokeDasharray = String(length);
        draw();
        gsap.to(pos, {
          p: 1,
          ease: "none",
          onUpdate: draw,
          scrollTrigger: {
            trigger: sheet,
            start: "top 70%",
            end: "bottom bottom",
            scrub: true,
          },
        });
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
    import("three").then((T) => {
      if (!alive) return;
      let renderer;
      try {
        renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        return;
      }
      renderer.setSize(42, 42);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(35, 1, 0.1, 20);
      camera.position.z = 4;
      const geometry = new T.SphereGeometry(0.91, 32, 24),
        material = new T.MeshStandardMaterial({
          color: 0xd80579,
          roughness: 0.22,
          metalness: 0.28,
        });
      scene.add(
        new T.Mesh(geometry, material),
        new T.HemisphereLight(0xfff2fc, 0x691136, 2),
      );
      const key = new T.DirectionalLight(0xffffff, 3.4);
      key.position.set(-2, 3, 4);
      scene.add(key);
      renderer.render(scene, camera);
      dot.appendChild(renderer.domElement);
      dot.classList.add("rendered");
      release = () => {
        renderer.domElement.remove();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        dot.classList.remove("rendered");
      };
    });
    return () => {
      alive = false;
      pageProgress.kill();
      motion.revert();
      release?.();
    };
  }, []);
  useEffect(() => {
    const galleryMotion = gsap.matchMedia();
    galleryMotion.add("(prefers-reduced-motion: no-preference)", () => {
      for (const card of galleryGrid.current.children) {
        gsap.fromTo(card, { "--gallery-progress": 0 }, {
          "--gallery-progress": 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            start: "top 98%",
            end: "top 65%",
            scrub: true,
          },
        });
      }
    });
    ScrollTrigger.refresh();
    return () => galleryMotion.revert();
  }, [activeFilter]);
  return (
    <main ref={main} id="top" tabIndex={-1}>
      <div className="scroll-progress" aria-hidden="true" />
      <header className="hero">
        <CellTrail />
        <div className="hero-frame">
          <div className="hero-art">
            <nav className="hero-nav" aria-label="Primary navigation">
              <a href="#top" data-text="HOME">
                <span>Home</span>
              </a>
              <a href="#hematology" data-text="HEMATOLOGY">
                <span>Hematology</span>
              </a>
              <a href="#top" className="current" data-text="SUN SHANE">
                <span>SUN SHANE</span>
              </a>
              <a href="#procedures" data-text="COMPLETION PHOTOS">
                <span>COMPLETION PHOTOS</span>
              </a>
            </nav>
            <p className="hero-portfolio-kicker">HEMATOLOGY / COMPLETION PORTFOLIO</p>
            <h1 className="hero-name">
              <span>
                Nicole Sha<span className="hero-name-ending">ne</span>
              </span>
              <span className="hero-surname">Jumawid</span>
            </h1>
            <div className="hero-actions">
              <FolderFloat
                label={portfolio.submittedTo}
                sublabel="submitted to"
                trigger="click"
                width={150}
                height={100}
                radius={10}
                flapAngle={26}
                folderColor="#81224c"
                frontColor="#a32c60"
                paperColor="#ffe0ec"
                labelColor="#fff4f8"
              />
              <a className="hero-scroll" href="#procedures">
                Explore the photos <span aria-hidden="true">↓</span>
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
              {ribbon.flatMap((album, i) =>
                Array.from({ length: HELIX.slices * 2 }, (_, j) => (
                  <div
                    key={i + "-" + j}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      transformOrigin: "0 0",
                      backfaceVisibility: "hidden",
                      backgroundRepeat: "no-repeat",
                      backgroundImage: "url(" + JSON.stringify(album.src) + ")",
                    }}
                  />
                )),
              )}
            </div>
          </div>
        </div>
      </header>
      <div className="sheet" id="procedures">
        <div className="sheet-inner">
          <svg
            className="trajectory"
            viewBox="0 209 697 1839"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path className="guide" d={curve} />
            <path className="thread" d={curve} />
          </svg>
          <i className="bead" aria-hidden="true" />
          <div className="rows" id="hematology">
            {albums.map((album, i) => (
              <section key={album.name} className="notebook-run" aria-label={album.name}
                style={{ "--notebook-scroll": (110 + album.photos.length * 48) + "svh" }}>
                <ProcedureNotebook
                  title={"File " + String(i + 1).padStart(2, "0")}
                  subtitle={album.name}
                  line={album.sourceCount === 1 ? "3 reference views" : `${album.photos.length} photo views`}
                  sheets={album.photos.map((p, j) => ({
                    image: p.src, title: p.caption, alt: album.name + " · " + p.caption,
                    code: String(j + 1).padStart(2, "0"), position: p.position, scale: p.scale,
                  }))}
                  onPhoto={(j) => open(photoGroups[i].photos, j)}
                />
              </section>
            ))}
          </div>
        </div>
      </div>
      <section className="photo-gallery" id="all-photos" aria-labelledby="gallery-title">
        <div className="photo-gallery-inner">
          <h2 id="gallery-title">All photos</h2>
          <div className="gallery-filters" role="group" aria-label="Filter photos by procedure">
            {galleryFilters.map((filter) => (
              <button type="button" key={filter.name}
                aria-pressed={activeFilter === filter}
                aria-controls="gallery-photos"
                onClick={() => setActiveFilter(filter)}>
                {filter.name}
              </button>
            ))}
          </div>
          <ul className="photo-gallery-grid" id="gallery-photos" ref={galleryGrid}>
            {activeFilter.photos.map((photo, index) => (
              <li className="gallery-card" key={`${photo.name}-${index}`}>
                <button type="button" className="gallery-card-button"
                  aria-label={`View ${photo.name}: ${photo.caption}`}
                  onClick={() => open(activeFilter.photos, index)}>
                  <span className="gallery-card-image">
                    <Photo photo={photo} loading="lazy" cropToFrame={index % 3 === 0} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <PrintEditionLink />
      <a className="back-to-top" href="#top" aria-label="Back to top" hidden>
        <span aria-hidden="true">↑</span>
      </a>
      <dialog
        ref={viewer}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close();
        }}
        aria-labelledby="viewer-title"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div className="viewerHead">
          <h2 id="viewer-title">{photo.name}</h2>
          <button onClick={() => viewer.current.close()}>Close ×</button>
        </div>
        <div className="enlarged">
          <Photo photo={photo} />
        </div>
        <p aria-live="polite">
          {photo.caption} · {selection.index + 1} / {selection.photos.length}
        </p>
        <div className="controls">
          <button onClick={() => move(-1)}>← Previous</button>
          <button onClick={() => move(1)}>Next →</button>
        </div>
      </dialog>
    </main>
  );
}
