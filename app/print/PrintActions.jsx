"use client";

export default function PrintActions() {
  async function print() {
    // Wait for the actual photographs and available fonts before opening the dialog.
    await document.fonts.ready;
    const images = [...document.querySelectorAll(".folio-page img")];
    await Promise.allSettled(images.map(img => img.decode()));
    if (images.some(img => !img.naturalWidth)) {
      window.alert("Some photographs could not load. Please reload the page before printing.");
      return;
    }
    window.print();
  }
  return <nav className="folio-controls" aria-label="Print edition actions">
    <a href="/">← Back to portfolio</a>
    <span>Print edition / A4</span>
    <button type="button" onClick={print}>Print / Save PDF ↓</button>
  </nav>;
}
