// The /admin editor and its API exist only under `next dev` (files named *.dev.js / *.dev.jsx).
// `next build` makes the usual static export without them.
const dev = process.env.NODE_ENV !== "production";
export default {
  output: dev ? undefined : "export",
  devIndicators: false,
  pageExtensions: dev ? ["dev.jsx", "dev.js", "jsx", "js"] : ["jsx", "js"],
};
