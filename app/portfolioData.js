// The web portfolio, photo viewer and print edition share this one data source.
// All editable content lives in app/content.json (edit it at /admin while `npm run dev` runs).
// The first FEATURED photos go in the notebook and print edition; the photo viewer shows all.
import content from "./content.json";

export const portfolio = content.portfolio;
export const galleryTitle = content.galleryTitle || "All photos";

const FEATURED = 6;

function placeholderViews(src) {
  return ["Left detail", "Right detail", "Full reference photo"].map((caption, j) => ({
    src,
    caption,
    position: ["left", "right", "center"][j],
    scale: j === 2 ? 1 : 1.65,
  }));
}

export const albums = content.sections.map((section) => {
  const { name, cover: src, photos: images = [] } = section;
  const real = images.length > 0;
  const gallery = real
    ? images.map((item, j) => ({
        src: item.src,
        width: item.width,
        height: item.height,
        caption: item.caption || `${name} - Photo ${j + 1}`,
        position: item.position || "center",
        scale: item.scale ?? 1,
      }))
    : placeholderViews(src);
  const photos = gallery.slice(0, FEATURED);
  const sourceCount = new Set(photos.map((p) => p.src)).size;
  return {
    name,
    src,
    description: section.description || "",
    icon: section.icon || "droplet",
    span: section.span || 1,
    hasPhotos: real,
    photos,
    gallery,
    sourceCount,
  };
});
