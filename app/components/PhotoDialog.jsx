"use client";
// shadcn/ui-style Dialog (built on the same Radix primitive shadcn uses).
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef } from "react";

export default function PhotoDialog({ open, onOpenChange, title, photos, index, onIndexChange }) {
  const photo = photos[index];
  const strip = useRef(null);
  const count = photos.length;
  const go = (step) => onIndexChange((index + step + count) % count);

  useEffect(() => {
    strip.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [index, open]);

  if (!photo) return null;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sd-overlay" />
        <Dialog.Content
          className="sd-content"
          aria-describedby="sd-desc"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") go(-1);
            if (e.key === "ArrowRight") go(1);
          }}
        >
          <div className="sd-header">
            <Dialog.Title className="sd-title">{title}</Dialog.Title>
            <Dialog.Description id="sd-desc" className="sd-desc" aria-live="polite">
              {photo.caption} · {index + 1} of {count}
            </Dialog.Description>
          </div>
          <div className="sd-stage">
            <img
              key={photo.src + index}
              src={photo.src}
              alt={photo.caption}
              style={{
                objectPosition: photo.position,
                objectFit: photo.scale !== 1 ? "cover" : "contain",
                transformOrigin: photo.position,
                transform: `scale(${photo.scale})`,
              }}
            />
            {count > 1 && (
              <>
                <button type="button" className="sd-nav sd-prev" onClick={() => go(-1)} aria-label="Previous photo">
                  <ChevronLeft size={20} />
                </button>
                <button type="button" className="sd-nav sd-next" onClick={() => go(1)} aria-label="Next photo">
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
          {count > 1 && (
            <div className="sd-strip" ref={strip} role="list" aria-label="Photos">
              {photos.map((p, i) => (
                <button
                  type="button"
                  role="listitem"
                  key={p.src + i}
                  aria-current={i === index}
                  aria-label={`Show ${p.caption}`}
                  onClick={() => onIndexChange(i)}
                >
                  <img src={p.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
          <Dialog.Close className="sd-close" aria-label="Close">
            <X size={16} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
