"use client";
// Port of Magic UI's BlurFade (https://magicui.design/docs/components/blur-fade)
// using CSS transitions instead of motion/react. Same props and defaults.
import { useEffect, useRef, useState } from "react";

const OFFSETS = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] };

export default function BlurFade({
  children,
  className = "",
  duration = 0.4,
  delay = 0,
  offset = 6,
  direction = "down",
  inView = false,
  inViewMargin = "-50px",
  blur = "6px",
  style,
}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(!inView);

  useEffect(() => {
    if (!inView) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: inViewMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, inViewMargin]);

  const [x, y] = OFFSETS[direction] || OFFSETS.down;
  return (
    <div
      ref={ref}
      className={`blur-fade ${shown ? "is-shown" : ""} ${className}`}
      style={{
        "--bf-x": `${x * offset}px`,
        "--bf-y": `${y * offset}px`,
        "--bf-blur": blur,
        "--bf-duration": `${duration}s`,
        "--bf-delay": `${0.04 + delay}s`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
