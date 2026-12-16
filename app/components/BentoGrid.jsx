"use client";
// Port of Magic UI's BentoGrid / BentoCard / Marquee
// (https://magicui.design/docs/components/bento-grid) to this site's plain CSS.
import { ArrowRight } from "lucide-react";

export function Marquee({ children, reverse = false, pauseOnHover = false, repeat = 4, className = "", style }) {
  return (
    <div
      className={`mq ${pauseOnHover ? "mq-pause" : ""} ${reverse ? "mq-reverse" : ""} ${className}`}
      style={style}
    >
      {Array.from({ length: repeat }, (_, i) => (
        <div className="mq-track" key={i} aria-hidden={i > 0 || undefined}>
          {children}
        </div>
      ))}
    </div>
  );
}

export function BentoGrid({ children, className = "" }) {
  return <div className={`bento-grid ${className}`}>{children}</div>;
}

export function BentoCard({ name, description, background, Icon, cta, onClick, span = 1, className = "" }) {
  return (
    <div className={`bento-card bento-span-${span} ${className}`}>
      <div className="bento-bg">{background}</div>
      <div className="bento-body">
        {Icon && <Icon className="bento-icon" aria-hidden="true" />}
        <h3>{name}</h3>
        <p>{description}</p>
      </div>
      <div className="bento-cta">
        <button type="button" onClick={onClick}>
          {cta} <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="bento-overlay" aria-hidden="true" />
    </div>
  );
}
