"use client";

import { useEffect, useRef, useState } from "react";

const track = "/music/Taylor Swift – I Can Do It With A Broken Heart (Lyrics).mp3";

export default function VinylPlayer() {
  const audioRef = useRef(null);
  const buttonRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    const controller = new AbortController();
    document.addEventListener("play", (event) => {
      if (event.target instanceof HTMLVideoElement) audio.pause();
    }, { capture: true, signal: controller.signal });
    audio.volume = 0.6;
    audio.play().catch((error) => {
      if (error.name !== "NotAllowedError" || controller.signal.aborted) return;
      document.addEventListener("click", (event) => {
        if (!buttonRef.current?.contains(event.target) && !event.target.closest?.("#videos") && audio.paused) {
          audio.play().catch(() => {});
        }
      }, { capture: true, once: true, signal: controller.signal });
    });
    return () => controller.abort();
  }, []);

  const label = playing ? "Pause music" : "Play music";
  return (
    <>
      <audio ref={audioRef} src={track} loop preload="metadata"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onWaiting={() => setPlaying(false)} onError={() => setPlaying(false)} />
      <button ref={buttonRef} type="button" className="floating-vinyl" data-playing={playing}
        aria-label={label} title={label} onClick={() => {
          const audio = audioRef.current;
          if (audio.paused) audio.play().catch(() => {});
          else audio.pause();
        }} />
    </>
  );
}
