/**
 * Next.js image loader: identical to ParaFikra's (src/lib/image-loader.ts).
 *
 * Images are served by Cloudinary only; Vercel image optimization is never
 * used. URLs that already carry transformations (ParaFikra stores
 * f_auto,q_auto URLs) are returned untouched, so Fikracos requests the exact
 * same files ParaFikra does and hits Cloudinary's existing CDN cache instead
 * of generating new derived images (slow on first hit, and counted against
 * the free plan's transformation quota). Raw uploads get the same
 * f_auto,q_<q>,w_<width>,c_limit string ParaFikra produces, so those
 * derivatives are shared too (both apps keep Next's default image sizes).
 */
export default function cloudinaryLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  if (src.includes("res.cloudinary.com") && src.includes("/upload/")) {
    if (!src.includes("/upload/f_auto") && !src.includes("/upload/w_")) {
      const q = quality || "auto";
      return src.replace("/upload/", `/upload/f_auto,q_${q},w_${width},c_limit/`);
    }
  }
  return src;
}
