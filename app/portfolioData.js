// The web portfolio, photo viewer and print edition share this one data source.
// Add original documentation photographs as the third entry of an album.
// A photo can be a path string or { src, caption, position, scale }.
export const portfolio = {
  brand: "SUN SHANE",
  student: "Nicole Shane Jumawid",
  submittedTo: "John Amair Baguamama, RMT",
  subject: "Hematology",
  portrait: "/hero-portrait.png",
  pdf: "/pdf/hematology-folio.pdf",
};

const entries = [
  ["Venipuncture", "/cover0.webp"],
  ["Butterfly", "/cover1.webp"],
  ["Capillary", "/cover2.webp"],
  ["ETS", "/cover3.webp"],
  ["Blood Smear", "/cover4.webp"],
];

export const albums = entries.map(([name, src, images]) => {
  const photos = ["Left detail", "Right detail", "Full reference photo"].map(
    (caption, j) => {
      const item = images?.[j];
      const original = typeof item === "string" ? { src: item } : item;
      return {
        src: original?.src || src,
        caption: original?.src ? original.caption || `${name} - Photo ${j + 1}` : caption,
        position: original?.src ? original.position || "center" : ["left", "right", "center"][j],
        scale: original?.src ? original.scale ?? 1 : j === 2 ? 1 : 1.65,
      };
    },
  );
  const sourceCount = new Set(photos.map((p) => p.src)).size;
  return { name, src, photos, sourceCount };
});
