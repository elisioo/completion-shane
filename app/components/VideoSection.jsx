import "./videos.css";

export default function VideoSection() {
  return (
    <section className="video-section" id="videos" aria-labelledby="video-title">
      <div className="video-library">
        <header className="video-heading">
          <h2 id="video-title">Hematology completion film</h2>
        </header>
        <div className="video-screen">
          <video controls muted playsInline preload="none" aria-labelledby="video-title"
            poster="/videos/completion.webp" src="/videos/completion.mp4" />
        </div>
      </div>
    </section>
  );
}
