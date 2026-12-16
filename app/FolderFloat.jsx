"use client";

import { useRef, useState } from "react";
import "./FolderFloat.css";

export default function FolderFloat({
  label = "Design feedback", sublabel, trigger = "hover", defaultOpen = false,
  folderColor = "#3f3f46", frontColor = "#52525b", labelColor = "#f5f5f5",
  paperColor = "#f5f5f5", width = 200, height = 148, radius = 14,
  flapAngle = 34, restAngle = 16, openDuration = 520, className = "",
  items, onOpenChange,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const triggerRef = useRef(null);
  const hover = trigger === "hover";
  const count = items?.length ?? 4;
  const sub = sublabel || `${count} ${count === 1 ? "note" : "notes"}`;
  function set(next) {
    if (open === next) return;
    setOpen(next);
    onOpenChange?.(next);
  }
  return (
    <div
      className={`folder-float${className ? ` ${className}` : ""}`}
      data-open={open ? "" : undefined}
      data-trigger={trigger}
      onPointerEnter={hover ? () => set(true) : undefined}
      onPointerLeave={
        hover
          ? () => {
              set(false);
            }
          : undefined
      }
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          set(false);
          triggerRef.current?.focus({ preventScroll: true });
        }
      }}
      style={{
        "--ff-w": `${width}px`,
        "--ff-h": `${height}px`,
        "--ff-r": `${radius}px`,
        "--ff-back": folderColor,
        "--ff-front": frontColor,
        "--ff-paper": paperColor,
        "--ff-label": labelColor,
        "--ff-angle": `${flapAngle}deg`,
        "--ff-rest": `${restAngle}deg`,
        "--ff-open": `${openDuration}ms`,
        "--ff-close": `${Math.round(openDuration * 0.6)}ms`,
      }}
    >
      <div className="folder-float__folder">
        <span className="folder-float__back" aria-hidden="true" />
        <div className="folder-float__reveal" aria-hidden={!open}>
          <img className="folder-float__portrait" src="/img/prof.png" alt={label} draggable={false} />
          <span className="folder-float__smoke" aria-hidden="true">
            <i /><i /><i />
          </span>
        </div>
        <span className="folder-float__front" aria-hidden="true">
          <span className="folder-float__label">{label}</span>
          <span className="folder-float__sub">{open && !hover ? "Close folder" : sub}</span>
        </span>
        <button
          ref={triggerRef}
          type="button"
          className="folder-float__trigger"
          aria-expanded={open}
          aria-label={`${open ? "Close" : "Open"} folder for ${label}`}
          onClick={() => set(!open)}
        />
      </div>
    </div>
  );
}
