/**
 * Next.js image loader for ParaFikra's Cloudinary assets: injects on-the-fly
 * transformations (format, quality, width). Other URLs are returned untouched.
 */
export default function cloudinaryLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.includes("res.cloudinary.com") && src.includes("/upload/")) {
    const [base, rest] = src.split("/upload/");
    // Drop transformations already baked in by ParaFikra (e.g. f_auto,q_auto/) so ours apply cleanly.
    const path = rest.replace(/^((?:(?:f|q|w|h|c|g|dpr|ar|fl)_[^,/]+,?)+\/)+/, "");
    return `${base}/upload/f_auto,q_${quality ?? "auto"},w_${width},c_limit/${path}`;
  }
  // Other hosts: pass the width through so Next's loader contract is honoured.
  if (/^https?:\/\//.test(src)) return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  return src;
}
