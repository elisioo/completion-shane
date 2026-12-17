"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { albums, portfolio } from "./portfolioData";
import "./SiteFooter.css";

const nav = [
  ["Hematology", "#top"],
  ["Procedures", "#procedures"],
  ["Video", "#videos"],
  ["All photos", "#all-photos"],
  ["Print edition", "#print-edition"],
];

// Big wordmark at the bottom, e.g. "sun shane".
const wordmark = (portfolio.brand || portfolio.student).toLowerCase();

export default function SiteFooter() {
  const root = useRef(null);

  useEffect(() => {
    const footer = root.current;
    const word = footer.querySelector(".sf-word");
    const letters = Array.from(word.querySelectorAll(".sf-letter > span"));

    // Size the wordmark so it runs edge to edge, like the reference.
    function fit() {
      word.style.fontSize = "100px";
      const ratio = footer.clientWidth / word.scrollWidth;
      word.style.fontSize = 100 * ratio * 0.995 + "px";
    }
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(footer);
    document.fonts?.ready.then(fit);

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const pool = wordmark.replace(/\s/g, "");
      const timers = [];
      // Each letter shuffles through other letters of the word before it settles.
      function scramble() {
        timers.splice(0).forEach(clearInterval);
        letters.forEach((el, i) => {
          const final = el.dataset.char;
          if (final === " ") return;
          let ticks = 6 + i * 2;
          const id = setInterval(() => {
            el.textContent = ticks-- > 0 ? pool[Math.floor(Math.random() * pool.length)] : final;
            if (ticks < 0) clearInterval(id);
          }, 55);
          timers.push(id);
        });
      }
      // Watch the elements themselves rather than scroll positions, so the
      // pinned hero and lazy-loaded media above can't put the trigger off.
      function whenVisible(target, threshold, timeline, onShow) {
        const io = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) {
            onShow?.();
            timeline.play();
          } else if (entry.boundingClientRect.top > 0) {
            timeline.reverse(); // scrolled back up past it: reset for next time
          }
        }, { threshold });
        io.observe(target);
        return io;
      }
      const reveal = gsap.timeline({ paused: true });
      reveal
        .from(letters, {
          yPercent: 105,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.045,
        })
        .from(
          footer.querySelectorAll(".sf-reveal"),
          { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 },
          0,
        );
      const intro = gsap.timeline({ paused: true }).from(
        footer.querySelectorAll(".sf-top > *, .sf-hero > *"),
        { y: 30, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.07 },
      );
      const observers = [
        whenVisible(footer.querySelector(".sf-hero"), 0.2, intro),
        whenVisible(word, 0.5, reveal, scramble),
      ];
      return () => {
        observers.forEach((io) => io.disconnect());
        timers.forEach(clearInterval);
        letters.forEach((el) => (el.textContent = el.dataset.char));
      };
    });

    return () => {
      resize.disconnect();
      motion.revert();
    };
  }, []);

  return (
    <footer ref={root} className="site-footer">
      <div className="sf-top">
        <nav className="sf-nav" aria-label="Footer navigation">
          {nav.map(([label, href]) => (
            <a key={href} className="sf-link" href={href}>{label}</a>
          ))}
        </nav>

        <a className="sf-mark" href="#top" aria-label="Back to top">
          <svg viewBox="0 0 50 32" aria-hidden="true">
            <ellipse cx="25" cy="16" rx="23.5" ry="14.5" />
            <text x="25" y="21.5" textAnchor="middle">ns</text>
          </svg>
        </a>

        <div className="sf-aside">
          <div className="sf-links">
            <a className="sf-link" href={portfolio.pdf} download>Download PDF</a>
            <a className="sf-link" href={portfolio.pdf} target="_blank" rel="noreferrer">Preview PDF</a>
            <a className="sf-link" href="#top">Back to top</a>
          </div>
          <p className="sf-meta">
            {portfolio.subject} <br />
            Completion portfolio
          </p>
        </div>
      </div>

      <div className="sf-hero">
        <h2>Thank you for looking closer.</h2>
        <p>
          {albums.length} procedures, one completion portfolio, submitted to {portfolio.submittedTo}.
        </p>
        <a className="sf-link sf-cta" href={portfolio.pdf} download>Download the portfolio</a>
      </div>

      <div className="sf-bottom">
        <div className="sf-legal">
          <span className="sf-reveal">© {new Date().getFullYear()} {portfolio.student}</span>
          <span className="sf-reveal">Clinical laboratory · {portfolio.subject}</span>
        </div>
        <p className="sf-word" aria-label={wordmark}>
          {Array.from(wordmark).map((char, i) => (
            <span key={i} className="sf-letter" aria-hidden="true">
              <span data-char={char === " " ? " " : char}>{char === " " ? " " : char}</span>
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
