"use client";

/**
 * Custom Next.js Image loader that injects Cloudinary on-the-fly transformations.
 * Reduces 4MB PNG raw assets down to ~20KB modern WebP/AVIF images.
 * Bypasses Vercel image optimization entirely to prevent 402 quota limits.
 */
export default function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (src.includes("res.cloudinary.com") && src.includes("/upload/")) {
    // Avoid double-injecting if already has transformations
    if (!src.includes("/upload/f_auto") && !src.includes("/upload/w_")) {
      const q = quality || "auto";
      const params = `f_auto,q_${q},w_${width},c_limit`;
      return src.replace("/upload/", `/upload/${params}/`);
    }
  }
  return src;
}
